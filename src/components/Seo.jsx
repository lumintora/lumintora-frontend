import { useEffect } from 'react'

/* Per-route head manager — no dependency. Sets <title>, description, canonical
 * and Open Graph / Twitter tags, and optional JSON-LD. Reused by every public
 * page so each route is correctly titled for search engines and link previews.
 * (The build-time prerenderer, scripts/prerender.mjs, writes the same values
 * into static HTML so non-JS crawlers and social scrapers get them too.) */

const SITE = 'https://www.lumintora.in'
const DEFAULT_IMAGE = SITE + '/favicon.svg'

function setMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) { el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el) }
  el.setAttribute('href', href)
}

export default function Seo({ title, description, path = '/', image = DEFAULT_IMAGE, type = 'website', jsonLd = null }) {
  useEffect(() => {
    // Match the prerenderer's canonical form: trailing slash (how Pages serves it).
    const url = SITE + (path === '/' ? '/' : path.replace(/\/+$/, '') + '/')
    if (title) document.title = title
    setMeta('name', 'description', description)
    setLink('canonical', url)

    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:image', image)
    setMeta('property', 'og:site_name', 'Lumintora')

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', image)

    const prev = document.getElementById('route-jsonld')
    if (prev) prev.remove()
    if (jsonLd) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.id = 'route-jsonld'
      s.textContent = JSON.stringify(jsonLd)
      document.head.appendChild(s)
    }
  }, [title, description, path, image, type, jsonLd])

  return null
}
