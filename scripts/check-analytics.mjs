#!/usr/bin/env node
/**
 * Analytics guard. Opens the BUILT site (dist/) in headless Chrome and reads what the site hands to Google Analytics
 * (window.dataLayer). Every outside address is blocked, so nothing reaches GA4, Meta or the CRM.
 *
 *   npm run build && npm run check:analytics
 */
import { existsSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import { preview } from 'vite'

const executablePath = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p))
const product = `/products/${readdirSync('dist/products').find((f) => f.endsWith('.html')).replace('.html', '')}`

const server = await preview({ preview: { port: 4179 }, logLevel: 'error' })
const base = server.resolvedUrls.local[0].replace(/\/$/, '')
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] })

/** A new visitor. `crm` is what the CRM answers to the lead form (null: it cannot be reached). */
async function visit(path, { consent, crm = null } = {}) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  await page.setRequestInterception(true)
  page.on('request', (r) => {
    if (r.url().startsWith(base) || r.url().startsWith('data:')) return r.continue()
    if (crm && r.url().includes('/go/wa/lead'))
      return r.respond({
        status: 200,
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
        contentType: 'application/json',
        body: JSON.stringify(crm),
      })
    r.abort()
  })
  if (consent) await page.evaluateOnNewDocument((c) => localStorage.setItem('fortu_cookie_consent', c), consent)
  await page.goto(base + path, { waitUntil: 'load' })
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__)
  return page
}
const events = (page) =>
  page.evaluate(() => [...window.dataLayer].filter((a) => a[0] === 'event').map((a) => ({ name: a[1], ...a[2] })))
const count = async (page, name) => (await events(page)).filter((e) => e.name === name).length
const press = (page, selector, text) =>
  page.evaluate(
    (s, t) => [...document.querySelectorAll(s)].find((el) => el.textContent.trim().startsWith(t)).click(),
    selector,
    text,
  )

async function sendLeadForm(page) {
  await page.click('[data-track-source="hubungi_sales"] a')
  await page.waitForSelector('#lead-name')
  await page.type('#lead-name', 'Uji Coba')
  await page.type('#lead-phone', '081234567890')
  await page.evaluate(() => document.querySelector('.leadform-panel input[type=radio]').click())
  await page.click('.leadform-panel button[type=submit]')
  await page.waitForSelector('[data-testid="lead-chat-step"] a')
}
/** Presses "Buka WhatsApp" and says whether the browser would really open the link. */
const openChat = (page) =>
  page.evaluate(() => {
    let opens = false
    const last = (e) => {
      opens = !e.defaultPrevented
      e.preventDefault()
    }
    window.addEventListener('click', last)
    document.querySelector('[data-testid="lead-chat-step"] a').click()
    window.removeEventListener('click', last)
    return opens
  })

const checks = {
  async 'one lead is one generate_lead and one go_to_whatsapp'() {
    const page = await visit('/hubungi', { consent: 'accepted', crm: { url: 'https://wa.me/628111111111?text=Halo' } })
    await sendLeadForm(page)
    assert.equal(await count(page, 'generate_lead'), 1, 'generate_lead after sending the form')
    assert.equal(await count(page, 'go_to_whatsapp'), 0, 'go_to_whatsapp before WhatsApp is opened')
    assert.equal(await openChat(page), true)
    await openChat(page)
    assert.equal(await count(page, 'generate_lead'), 1, 'generate_lead after opening WhatsApp twice')
    assert.equal(await count(page, 'go_to_whatsapp'), 1, 'go_to_whatsapp after opening WhatsApp twice')
  },
  async 'WhatsApp still opens when the CRM cannot be reached'() {
    const page = await visit('/hubungi', { consent: 'accepted' })
    await sendLeadForm(page)
    assert.equal(await openChat(page), true, 'the chat link is blocked')
    assert.equal(await count(page, 'lead_form_open'), 1)
    assert.equal(await count(page, 'go_to_whatsapp'), 1)
  },
  async 'events before the cookie choice are sent on accept, once'() {
    const page = await visit(product)
    assert.equal(await count(page, 'view_product'), 0, 'sent before consent')
    await press(page, '.cookie-banner button', 'Terima')
    const sent = await events(page)
    assert.equal(sent.filter((e) => e.name === 'view_product').length, 1)
    // GA4 counts the page views from before the choice itself; one more here would count the page twice
    assert.equal(sent.filter((e) => e.name === 'page_view').length, 0)
  },
  async 'nothing is sent after decline'() {
    const page = await visit(product)
    await press(page, '.cookie-banner button', 'Tolak')
    assert.deepEqual(await events(page), [])
  },
  async '?cookies=tolak keeps a screen or a colleague out of the numbers'() {
    const page = await visit(`${product}?cookies=tolak`, {})
    assert.equal(await page.evaluate(() => localStorage.getItem('fortu_cookie_consent')), 'declined')
    assert.equal(await page.$('.cookie-banner'), null)
    assert.deepEqual(await events(page), [])
  },
}

const results = await Promise.all(
  Object.entries(checks).map(([name, run]) =>
    run().then(
      () => (console.log(`ok    ${name}`), true),
      (e) => (console.log(`FAIL  ${name}\n      ${e.message.replace(/\n/g, '\n      ')}`), false),
    ),
  ),
)
await browser.close()
process.exit(results.every(Boolean) ? 0 : 1)
