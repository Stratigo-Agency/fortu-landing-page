import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const request = vi.hoisted(() => vi.fn())
vi.mock('@/sanity/client', () => ({ client: { fetch: request } }))

const QUERY = '*[slug.current == $slug][0]'
const params = { slug: 'denso' }
const built = { title: 'From the build' }

// A page as the browser gets it: the build's answers sit in <script id="page-data">
const openPage = async (pageData: Record<string, unknown>) => {
  vi.resetModules()
  vi.stubGlobal('document', { getElementById: () => ({ textContent: JSON.stringify(pageData) }) })
  return import('./fetch')
}

beforeEach(() => {
  request.mockReset()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('fetchSanity when Sanity cannot be reached', () => {
  it('keeps the content the page was built with', async () => {
    const { fetchSanity } = await openPage({ [QUERY + JSON.stringify(params)]: built })
    request.mockRejectedValue(new Error('offline'))
    await expect(fetchSanity(QUERY, params)).resolves.toEqual(built)
  })

  it('asks Sanity again the next time', async () => {
    const { fetchSanity } = await openPage({ [QUERY + JSON.stringify(params)]: built })
    request.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ title: 'Edited' })
    await fetchSanity(QUERY, params)
    await expect(fetchSanity(QUERY, params)).resolves.toEqual({ title: 'Edited' })
  })

  it('still fails when there is no known content', async () => {
    const { fetchSanity } = await openPage({})
    request.mockRejectedValue(new Error('offline'))
    await expect(fetchSanity(QUERY, params)).rejects.toThrow('offline')
  })
})

it('content removed in Sanity is gone from the page too', async () => {
  const { fetchSanity } = await openPage({ [QUERY + JSON.stringify(params)]: built })
  request.mockResolvedValue(null)
  await expect(fetchSanity(QUERY, params)).resolves.toBeNull()
})
