/* Single source of truth for public, indexable routes.
 *
 * Imports the content data (plain ESM, no React) and produces, for every public
 * route, its canonical path, <title>, meta description, and a crawlable HTML
 * fragment (headings + prose) used by:
 *   - scripts/gen-sitemap.mjs  (sitemap.xml)
 *   - scripts/prerender.mjs    (static per-route HTML with content + meta)
 *
 * Keeping it in one place means the sitemap and the prerendered pages can never
 * drift from each other or from the app's actual content.
 */
import { pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const imp = (p) => import(pathToFileURL(resolve(here, p)).href)

const lld = await imp('../src/lib/lld.js')
const hld = await imp('../src/lib/hld.js')
const iv = await imp('../src/lib/interview.js')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const stripMd = (s) => String(s).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')
const clip = (s, n = 155) => { s = stripMd(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s }

// Render a content block (from any lib) to crawlable HTML text.
function blockHtml(b) {
  if (b.h3) return `<h3>${esc(stripMd(b.h3))}</h3>`
  if (b.p) return `<p>${esc(stripMd(b.p))}</p>`
  if (b.ul) return `<ul>${b.ul.map(li => `<li>${esc(stripMd(li))}</li>`).join('')}</ul>`
  if (b.num) return `<ol>${b.num.map(li => `<li>${esc(stripMd(li))}</li>`).join('')}</ol>`
  if (b.callout) return `<p>${esc(stripMd(b.callout))}</p>`
  if (b.warn) return `<p>${esc(stripMd(b.warn))}</p>`
  if (b.formula) return `<pre>${esc(b.formula)}</pre>`
  if (b.good || b.bad) return `<p>${esc(stripMd([b.bad, b.good].filter(Boolean).join(' → ')))}</p>`
  if (b.code && typeof b.code === 'string') return `<pre>${esc(b.code)}</pre>`
  if (b.code && typeof b.code === 'object') { const k = Object.keys(b.code)[0]; return `<pre>${esc(b.code[k])}</pre>` }
  if (b.table) return `<p>${esc(b.table.cols.join(' · '))}. ${b.table.rows.map(r => r.join(': ')).join('; ')}</p>`
  return ''
}

function sectionsHtml(sections) {
  return (sections || []).map(s =>
    `<h2>${esc(stripMd(s.h))}</h2>` + (s.body || []).map(blockHtml).join('')
  ).join('\n')
}

const routes = []
const add = (path, title, description, h1, lead, bodyHtml = '', priority = 0.7, changefreq = 'weekly') =>
  routes.push({ path, title, description, h1, lead, bodyHtml, priority, changefreq })

// ── Top-level public pages ───────────────────────────────────────────────────
add('/', 'Lumintora — Learn HLD, LLD & AI/ML System Design (Free, No Sign-in)',
  'Learn HLD, LLD and AI/ML systems design with clear explanations, working code in 5 languages, and top MNC interview questions fully solved. Free, no sign-in.',
  'Learn HLD, LLD & AI/ML system design', 'Engineering systems, not memorizing answers.',
  '', 1.0, 'daily')

add('/hld', 'HLD — High-Level System Design: Curriculum & Architecture Canvas | Lumintora',
  'Learn high-level design (HLD) and system design: capacity estimation, scalable architecture, distributed systems and reliability — then prove it on a live architecture canvas. Free, no sign-in.',
  'High-level system design (HLD)', 'Work through a structured curriculum, then prove it on a real architecture canvas.',
  '', 0.9, 'weekly')

add('/lld', 'LLD — Low-Level Design: SOLID & Design Patterns in 5 Languages | Lumintora',
  'Learn low-level design (LLD): SOLID principles and Gang of Four design patterns, each with a working, verified example in Java, Python, Go, TypeScript and C++. Free, no sign-in.',
  'Low-level & object-oriented design (LLD)', 'SOLID principles and design patterns, each with verified code in five languages.',
  '', 0.9, 'weekly')

add('/ai-systems', 'AI/ML Systems Design — Production ML Architecture (RAG, Serving, Agents) | Lumintora',
  'Learn AI/ML systems design: production reference architectures for RAG, model serving, agents and training — the real component stacks, key decisions and failure modes. Free, no sign-in.',
  'AI/ML systems design', 'The infrastructure around models — serving, retrieval, agents and training.',
  '', 0.9, 'weekly')

add('/interview', 'Top MNC LLD & HLD Interview Questions with Solutions | Lumintora',
  'LLD and HLD system-design interview questions asked at Amazon, Google, Meta, Microsoft and Uber — each with a full, structured solution. Free, no sign-in.',
  'Top MNC LLD & HLD interview questions — fully solved',
  'The design questions actually asked at top companies, worked through the way an interviewer wants to hear them.',
  '', 0.9, 'weekly')

add('/blog', 'Blog — engineering write-ups by the community | Lumintora',
  'Read and publish engineering blog posts — system design, LLD, AI/ML and interview experiences. Every profile can write and publish, free.',
  'Engineering write-ups', 'Read what the community is building and learning — and publish your own.', '', 0.7)

add('/hackathons', 'Hackathons — free to host for colleges & corporates | Lumintora',
  'Discover and host hackathons. Free for colleges, and open to corporates — post your hackathon, reach engineers, and manage it in one place.',
  'Hackathons', 'Discover hackathons from colleges and companies — and host your own, free.', '', 0.7)

add('/lld/workshop', 'LLD Class Designer — Practice Object-Oriented Design | Lumintora',
  'Practise low-level design in a live class designer: model classes, fields and relationships, then get a deterministic SOLID / object-modelling critique. Free, no sign-in.',
  'LLD class designer', 'Model a design and get an instant SOLID critique.', '', 0.6)

// ── LLD sections + ready topics ──────────────────────────────────────────────
for (const sec of lld.SECTIONS) {
  const list = (lld.TOPICS[sec.key] || [])
  add(`/lld/${sec.key}`, `${sec.title} — Low-Level Design (LLD) | Lumintora`, clip(sec.blurb),
    sec.title, clip(sec.blurb, 200), '', 0.7)
  for (const t of list.filter(t => t.status === 'ready')) {
    add(`/lld/${sec.key}/${t.key}`,
      `${t.title} — explained with code in Java, Python, Go, TypeScript & C++ | Lumintora`,
      clip(t.summary + ' Worked example in five languages.'),
      t.title, clip(t.summary, 200),
      sectionsHtml(t.sections) + (t.code ? `<h2>Example output</h2><pre>${esc(t.output)}</pre>` : ''),
      0.8)
  }
}

// ── HLD sections + ready topics ──────────────────────────────────────────────
for (const sec of hld.SECTIONS) {
  const list = (hld.TOPICS[sec.key] || [])
  add(`/hld/${sec.key}`, `${sec.title} — High-Level / System Design (HLD) | Lumintora`, clip(sec.blurb),
    sec.title, clip(sec.blurb, 200), '', 0.7)
  for (const t of list.filter(t => t.status === 'ready')) {
    add(`/hld/${sec.key}/${t.key}`, `${t.title} — System Design (HLD) explained | Lumintora`,
      clip(t.summary || t.title), t.title, clip(t.summary || t.title, 200),
      sectionsHtml(t.sections), 0.8)
  }
}

// ── Interview questions (ready) ──────────────────────────────────────────────
for (const kind of Object.keys(iv.QUESTIONS)) {
  for (const q of iv.QUESTIONS[kind].filter(q => q.status === 'ready')) {
    add(`/interview/${kind}/${q.slug}`,
      `${q.title} — ${kind.toUpperCase()} Interview Question & Solution | Lumintora`,
      clip(`${q.summary} Asked at ${q.companies.join(', ')}. Full solution with design, code and follow-ups.`),
      q.title, clip(q.summary, 200),
      `<p>Asked at: ${esc(q.companies.join(', '))}. Difficulty: ${esc(q.difficulty)}.</p>` + sectionsHtml(q.sections),
      0.85)
  }
}

export default routes
export { esc }
