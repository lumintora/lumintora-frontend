/* Submit all public URLs to IndexNow (Bing, Yandex, Seznam, Naver — not Google,
 * which doesn't support IndexNow). No account needed: the key file at
 * https://www.lumintora.in/<key>.txt proves ownership. Run after deploying so
 * the key file and pages are live.
 *   node scripts/indexnow.mjs
 */
import routes from './seo-routes.mjs'

const SITE = 'https://www.lumintora.in'
const HOST = 'www.lumintora.in'
const KEY = '1599d3a418aa947c8c5d961b0cd35653'

const urlList = routes.map(r => SITE + (r.path === '/' ? '/' : r.path + '/'))

const body = {
  host: HOST,
  key: KEY,
  keyLocation: `${SITE}/${KEY}.txt`,
  urlList,
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
})
const text = await res.text().catch(() => '')
console.log(`IndexNow -> ${res.status} ${res.statusText} (${urlList.length} urls)`)
if (text) console.log(text)
// 200 = accepted, 202 = accepted/pending validation. Both are success.
process.exit(res.status === 200 || res.status === 202 ? 0 : 1)
