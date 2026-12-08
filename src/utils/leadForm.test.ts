import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SALES_TEAMS, STAGING_CRM_URL, buildSalesWhatsAppUrl, isBaliContext } from '@/config/contact'
import { rememberCampaign } from '@/utils/attribution'
import { memoryStorage } from '@/test/memoryStorage'
import {
  LEAD_ENDPOINT,
  WILAYAH,
  initialWilayah,
  type LeadFormValues,
  fallbackHref,
  forgetContact,
  isIndonesianMobile,
  leadRequest,
  personalizeText,
  rememberContact,
  savedContact,
  submitLead,
  validateLeadForm,
  chatMessage,
  chatNumber,
  isInAppBrowser,
} from './leadForm'

const form = (v: Partial<LeadFormValues> = {}): LeadFormValues => ({
  name: 'Budi Santoso',
  phone: '0812-3456-7890',
  company: 'SMA Negeri 1',
  interest: 'IFP',
  wilayah: 'jabodetabek',
  website: '',
  ...v,
})

beforeEach(() => {
  vi.stubGlobal('sessionStorage', memoryStorage())
  vi.stubGlobal('localStorage', memoryStorage())
})

describe('validateLeadForm', () => {
  it('needs a name and an Indonesian mobile number', () => {
    expect(validateLeadForm(form())).toEqual({})
    expect(validateLeadForm(form({ name: ' ' })).name).toBeTruthy()
    expect(validateLeadForm(form({ phone: '' })).phone).toBe('Isi nomor WhatsApp Anda.')
    expect(validateLeadForm(form({ phone: '12345' })).phone).toContain('belum benar')
  })

  it('needs a region', () =>
    expect(validateLeadForm(form({ wilayah: '' })).wilayah).toBe('Pilih wilayah Anda.'))

  it('offers six regions, Jabodetabek first', () =>
    expect(WILAYAH.map((w) => w.label)).toEqual([
      'Jabodetabek',
      'Jawa',
      'Sumatera',
      'Bali & Nusa Tenggara',
      'Kalimantan',
      'Sulawesi & Indonesia Timur',
    ]))

  it('accepts the usual ways people write a number, like the CRM does', () => {
    for (const p of ['0812-3456-7890', '+62 812 3456 7890', '6281234567890', '812 3456 7890', '+62 (0)812-3456-7890']) {
      expect(isIndonesianMobile(p)).toBe(true)
    }
    expect(isIndonesianMobile('021')).toBe(false)
    expect(isIndonesianMobile('+1 415 555 0100')).toBe(false)
  })
})

describe('personalizeText', () => {
  it('puts the name and company into the greeting so the sales knows who writes', () => {
    expect(personalizeText('Halo Fortu, saya mau tanya tentang IFP 65.', 'Budi', 'SMA 1')).toBe(
      'Halo Fortu, saya Budi dari SMA 1. Mau tanya tentang IFP 65.',
    )
    expect(personalizeText('Halo Fortu, saya mau konsultasi kebutuhan layar.', 'Budi', '')).toBe(
      'Halo Fortu, saya Budi. Mau konsultasi kebutuhan layar.',
    )
    expect(personalizeText('Halo Fortu, saya mau tanya ke kantor Bali.', 'Ani', ' ')).toBe(
      'Halo Fortu, saya Ani. Mau tanya ke kantor Bali.',
    )
  })

  it('introduces the visitor before any other text, and stays within the CRM limit', () => {
    expect(personalizeText('Mau tanya partnership.', 'Budi', '')).toBe('Halo Fortu, saya Budi. Mau tanya partnership.')
    expect(personalizeText('x'.repeat(400), 'Budi', '').length).toBe(300)
  })
})

describe('leadRequest', () => {
  it('carries the clicked link (line, campaign, ad click ids) and the answers', () => {
    rememberCampaign('?utm_source=facebook&utm_medium=paid&utm_campaign=ifp-sekolah&fbclid=IwAR_x&gclid=G_y')
    const href = buildSalesWhatsAppUrl(SALES_TEAMS[0], { location: 'product_hero', productName: 'IFP 65' })
    const body = leadRequest(href, form({ company: '  ' }), 'id-1', 'https://fortu.co.id/products/ifp-65')
    expect(body).toEqual({
      submission_id: 'id-1',
      name: 'Budi Santoso',
      phone: '0812-3456-7890',
      company: undefined,
      product_interest: 'IFP',
      city: 'Jabodetabek',
      line: 'Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4',
      text: 'Halo Fortu, saya Budi Santoso. Mau tanya tentang IFP 65.',
      page_url: 'https://fortu.co.id/products/ifp-65',
      utm: { source: 'facebook', medium: 'paid', campaign: 'ifp-sekolah', content: 'product_hero' },
      fbclid: 'IwAR_x',
      gclid: 'G_y',
      website: undefined,
    })
  })

  it('sends the chip label as city', () => {
    const href = buildSalesWhatsAppUrl(SALES_TEAMS[0], { location: 'contact' })
    const bali = leadRequest(href, form({ wilayah: 'bali-nusra' }), 'id', 'https://fortu.co.id/')
    expect(bali.city).toBe('Bali & Nusa Tenggara')
    expect(bali.line).toBe('Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4')
    expect(leadRequest(href, form({ wilayah: '' }), 'id', 'https://fortu.co.id/').city).toBeUndefined()
  })
})

describe('submitLead', () => {
  const href = `${STAGING_CRM_URL}/go/wa?line=Jakarta-1`
  const body = leadRequest(href, form(), 'id-1', 'https://fortu.co.id/')
  const reply = (status: number, json: unknown) =>
    vi.fn(async () => new Response(JSON.stringify(json), { status, headers: { 'content-type': 'application/json' } }))

  it('posts to the CRM and returns the WhatsApp chat it gives', async () => {
    const fetchImpl = reply(200, { url: 'https://wa.me/6281300000000?text=Halo%20%23W7K2' })
    expect(await submitLead(href, body, fetchImpl)).toEqual({ ok: true, url: 'https://wa.me/6281300000000?text=Halo%20%23W7K2' })
    expect(LEAD_ENDPOINT).toBe(`${STAGING_CRM_URL}/go/wa/lead`)
    expect(fetchImpl).toHaveBeenCalledWith(LEAD_ENDPOINT, expect.objectContaining({ method: 'POST', body: JSON.stringify(body) }))
  })

  it('a number the CRM refuses comes back as an error to fix', async () => {
    expect(await submitLead(href, body, reply(400, { error: 'bad_request', fields: ['phone'] }))).toEqual({
      ok: false,
      phoneRejected: true,
      fallbackUrl: href,
    })
  })

  it('never blocks the chat: CRM down, offline or an odd answer fall back to the tracked link', async () => {
    for (const fetchImpl of [
      reply(503, { error: 'unavailable' }),
      reply(200, { url: 'https://evil.example/' }),
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    ]) {
      expect(await submitLead(href, body, fetchImpl as typeof fetch)).toEqual({ ok: false, phoneRejected: false, fallbackUrl: href })
    }
  })
})

describe('saved contact', () => {
  it('remembers the answers in this browser, and forgets them on request', () => {
    expect(savedContact()).toEqual({})
    rememberContact(form({ name: ' Budi ', website: 'bot' }))
    expect(savedContact()).toEqual({ name: 'Budi', phone: '0812-3456-7890', company: 'SMA Negeri 1', interest: 'IFP', wilayah: 'jabodetabek' })
    forgetContact()
    expect(savedContact()).toEqual({})
  })

  it('remembers the region and drops a value it does not know', () => {
    rememberContact(form({ wilayah: 'bali-nusra' }))
    expect(savedContact().wilayah).toBe('bali-nusra')
    localStorage.setItem('fortu_lead_contact', JSON.stringify({ name: 'Budi', phone: '0812', lokasi: 'bali', wilayah: 'mars' }))
    expect(savedContact().wilayah).toBe('')
  })

  it('ignores a damaged saved value', () => {
    localStorage.setItem('fortu_lead_contact', '{not json')
    expect(savedContact()).toEqual({})
    localStorage.setItem('fortu_lead_contact', JSON.stringify({ name: 1, interest: 'TV', wilayah: 'Medan' }))
    expect(savedContact()).toEqual({ name: '', phone: '', company: '', interest: '', wilayah: '' })
  })
})

describe('the chat step after the form', () => {
  const url = 'https://wa.me/6281300000010?text=Halo%20Fortu%2C%20saya%20Octa.%20%238P4F'

  it('reads the message and the sales number from the wa.me address', () => {
    expect(chatMessage(url)).toBe('Halo Fortu, saya Octa. #8P4F')
    expect(chatNumber(url)).toBe('+6281300000010')
    expect(chatMessage('not a url')).toBe('')
    expect(chatNumber('https://example.com/6281300000010')).toBe('')
  })

  it('knows the browsers inside Instagram, Facebook and TikTok', () => {
    expect(isInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X) Mobile/23G71 Instagram 456.0.0.36.62')).toBe(true)
    expect(isInAppBrowser('Mozilla/5.0 (Linux; Android 10) [FB_IAB/FB4A;FBAV/450.0]')).toBe(true)
    expect(isInAppBrowser('Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/17 Mobile Safari/604.1')).toBe(false)
  })
})

describe('isBaliContext', () => {
  it.each([['/bali'], ['/bali/videotron'], ['/bali/']])('%s is', (p) => expect(isBaliContext(p)).toBe(true))
  it.each([['/'], ['/balikpapan'], ['/products/bali']])('%s is not', (p) => expect(isBaliContext(p)).toBe(false))
  it.each(['bali-videotron', 'Search_Lombok', 'ntt_sekolah', 'promo nusra'])('campaign %s is', (c) =>
    expect(isBaliContext('/', c)).toBe(true))
  it.each(['balikpapan-promo', 'ifp-sekolah', ''])('campaign %s is not', (c) => expect(isBaliContext('/', c)).toBe(false))
})

describe('initialWilayah', () => {
  it('a saved answer wins over the page', () => expect(initialWilayah('jawa', '/bali')).toBe('jawa'))
  it('a Bali page or campaign picks Bali & Nusa Tenggara', () => {
    expect(initialWilayah('', '/bali/smartboard')).toBe('bali-nusra')
    expect(initialWilayah(undefined, '/products', 'bali-smartboard')).toBe('bali-nusra')
  })
  it('is empty otherwise', () => expect(initialWilayah('', '/products')).toBe(''))
})

describe('fallbackHref', () => {
  const link = (line: string) => `${STAGING_CRM_URL}/go/wa?line=${encodeURIComponent(line)}&text=Halo`
  const lineOf = (h: string) => new URL(h).searchParams.get('line')
  it('Bali answer goes to the Bali lines from any link', () =>
    expect(lineOf(fallbackHref(link('Jakarta-1,Jakarta-2'), 'bali-nusra'))).toBe('Pandilo,Kantor-Bali'))
  it.each(['Pandilo', 'KANTOR-BALI', 'pandilo,Jakarta-1'])('another answer on %s goes to the Jakarta sales', (l) =>
    expect(lineOf(fallbackHref(link(l), 'jawa'))).toBe('Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4'))
  it.each(['Medan-5', 'Kantor-Jakarta', 'Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4'])('another answer on %s keeps the link', (l) =>
    expect(fallbackHref(link(l), 'timur')).toBe(link(l)))
  it('no answer or a broken link keeps the link', () => {
    expect(fallbackHref(link('Pandilo'), '')).toBe(link('Pandilo'))
    expect(fallbackHref('not a url', 'bali-nusra')).toBe('not a url')
  })
  it('keeps the rest of the query', () =>
    expect(new URL(fallbackHref(link('Jakarta-1') + '&gclid=abc', 'bali-nusra')).searchParams.get('gclid')).toBe('abc'))
})
