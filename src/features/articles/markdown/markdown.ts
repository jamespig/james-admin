import DOMPurify from 'dompurify'
import { marked } from 'marked'

marked.setOptions({ gfm: false, breaks: false })
const renderer = new marked.Renderer()
renderer.html = () => ''
marked.use({ renderer })

const tags = [
  'p',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'ul',
  'ol',
  'li',
  'pre',
  'code',
  'em',
  'strong',
  'del',
  'hr',
  'a',
  'img',
]
export function safeMarkdown(source: string): string {
  const clean = DOMPurify.sanitize(
    marked.parse(source, { async: false }) as string,
    {
      ALLOWED_TAGS: tags,
      ALLOWED_ATTR: ['href', 'title', 'src', 'alt'],
      FORBID_TAGS: ['svg', 'math', 'style', 'script'],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
    },
  )
  const doc = new DOMParser().parseFromString(clean, 'text/html')
  for (const link of doc.querySelectorAll('a')) {
    const href = link.getAttribute('href')
    if (!href || !allowed(href, ['http:', 'https:', 'mailto:']))
      link.removeAttribute('href')
    else {
      link.setAttribute('rel', 'noopener noreferrer')
      link.setAttribute('target', '_blank')
    }
  }
  for (const img of doc.querySelectorAll('img')) {
    const src = img.getAttribute('src')
    if (!src || !allowed(src, ['https:'])) img.remove()
  }
  return doc.body.innerHTML
}
function allowed(raw: string, schemes: string[]): boolean {
  try {
    const url = new URL(raw)
    return schemes.includes(url.protocol)
  } catch {
    return false
  }
}
