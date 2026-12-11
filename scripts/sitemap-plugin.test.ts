import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { htmlFileFor, renderHead } from './sitemap-plugin'

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

describe('renderHead', () => {
  const html = renderHead(template, { loc: '/blog/a-b', title: 'A & "B" | Fortu Digital', description: 'Isi <b>', type: 'article' })

  it('writes the page own title, description, canonical and share tags, escaped', () => {
    expect(html).toContain('<title>A &amp; &quot;B&quot; | Fortu Digital</title>')
    expect(html).toContain('<meta name="description" content="Isi &lt;b&gt;" />')
    expect(html).toContain('<link rel="canonical" href="https://fortu.co.id/blog/a-b" />')
    expect(html).toContain('<meta property="og:url" content="https://fortu.co.id/blog/a-b" />')
    expect(html).toContain('<meta property="og:type" content="article" />')
    expect(html.match(/<title>/g)).toHaveLength(1)
    expect(html.match(/name="description"/g)).toHaveLength(1)
  })

  it('keeps the rest of index.html (scripts, app root)', () => {
    expect(html).toContain('<div id="app"></div>')
    expect(html).toContain('/src/main.ts')
  })

  it('names no address and sets no robots for the home/fallback file', () => {
    const home = renderHead(template, { loc: '/', title: 'Home' }, false)
    expect(home).not.toContain('rel="canonical"')
    expect(home).not.toContain('og:url')
    expect(home).not.toContain('name="robots"')
  })
})

it('htmlFileFor maps a page address to the file the host serves', () => {
  expect(htmlFileFor('/')).toBe('index.html')
  expect(htmlFileFor('/blog/x')).toBe('blog/x.html')
})

it('renderLlmsTxt starts with an H1 and lists pages by section', async () => {
  const { renderLlmsTxt } = await import('./sitemap-plugin')
  const txt = renderLlmsTxt([
    { loc: '/', title: 'Home' },
    { loc: '/products/ifp', title: 'IFP', description: 'Layar' },
  ])
  expect(txt.startsWith('# Fortu Digital\n')).toBe(true)
  expect(txt).toContain('## Produk\n\n- [IFP](https://fortu.co.id/products/ifp): Layar')
  expect(txt).not.toContain('## Studi kasus')
})
