import { describe, expect, it } from 'vitest'
import { safeMarkdown } from './markdown'

describe('safe Markdown preview', () => {
  it('renders CommonMark without raw HTML', () => {
    const html = safeMarkdown(
      '# Title\n\n**bold** <img src=x onerror=alert(1)>',
    )
    expect(html).toContain('<h1>Title</h1>')
    expect(html).toContain('<strong>bold</strong>')
    expect(html).not.toContain('<img')
  })
  it.each([
    '[x](javascript:alert(1))',
    '[x](data:text/html;base64,PHNjcmlwdD4=)',
    '[x](JaVaScRiPt:alert(1))',
    '[x](jav&#x61;script:alert(1))',
    '![x](data:image/svg+xml;base64,PHN2Zz4=)',
    '![x](http://example.com/x.png)',
    '<svg onload=alert(1)></svg>',
    '<a href="javascript:alert(1)" onclick="alert(1)">x</a>',
  ])('removes unsafe input: %s', (input) => {
    const html = safeMarkdown(input)
    expect(html).not.toMatch(
      /javascript:|data:|<svg|onerror|onload|onclick|<script/i,
    )
  })
  it('allows HTTPS images and approved links', () => {
    const html = safeMarkdown(
      '![alt](https://example.com/x.png) [web](https://example.com) [mail](mailto:a@example.com)',
    )
    expect(html).toContain('src="https://example.com/x.png"')
    expect(html).toContain('href="https://example.com"')
    expect(html).toContain('href="mailto:a@example.com"')
    expect(html).toContain('rel="noopener noreferrer"')
  })
})
