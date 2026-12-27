/* Generate public/sitemap.xml from the shared route manifest.
 * Runs before `vite build`, so Vite copies the fresh sitemap into dist/. */
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import routes from './seo-routes.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const SITE = 'https://www.lumintora.in'
const today = new Date().toISOString().slice(0, 10)
const canon = (p) => (p === '/' ? '/' : p + '/')   // trailing slash = the form Pages serves statically

const urls = routes.map(r => `  <url>
    <loc>${SITE}${canon(r.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority.toFixed(1)}</priority>
  </url>`).join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`

const out = resolve(here, '../public/sitemap.xml')
writeFileSync(out, xml)
console.log(`sitemap.xml: ${routes.length} urls -> ${out}`)
