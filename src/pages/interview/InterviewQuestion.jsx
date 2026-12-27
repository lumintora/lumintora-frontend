import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { KINDS, QUESTIONS, findQuestion } from '../../lib/interview'
import {
  ArrowRight, ArrowLeft, Clock, Building2, CheckCircle2, XCircle, Copy, Check, Terminal,
} from 'lucide-react'

const DIFF_CLASS = { Easy: 'green', Medium: 'amber', Hard: 'rose' }

function Inline({ text }) {
  const parts = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let last = 0, m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) parts.push(<strong key={m.index}>{tok.slice(2, -2)}</strong>)
    else parts.push(<code key={m.index}>{tok.slice(1, -1)}</code>)
    last = m.index + tok.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

function CodeSnippet({ code, lang }) {
  const isMulti = code && typeof code === 'object'
  const langs = isMulti ? Object.keys(code) : [lang || 'text']
  const [active, setActive] = useState(langs[0])
  const [copied, setCopied] = useState(false)
  const text = isMulti ? (code[active] ?? code[langs[0]]) : code
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1400) } catch {}
  }
  return (
    <div className="code-example">
      <div className="code-tabs">
        {isMulti
          ? langs.map(l => (
              <button key={l} className={`code-tab ${l === active ? 'active' : ''}`} onClick={() => setActive(l)}>{l}</button>
            ))
          : <span className="code-tab active" style={{ cursor: 'default' }}>{lang}</span>}
        <button className="code-copy" onClick={copy} aria-label="Copy code">
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-body"><code>{text}</code></pre>
    </div>
  )
}

function Table({ cols, rows }) {
  return (
    <div className="q-table-wrap">
      <table className="q-table">
        <thead><tr>{cols.map((c, i) => <th key={i}><Inline text={c} /></th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i}>{r.map((cell, j) => <td key={j}><Inline text={String(cell)} /></td>)}</tr>)}
        </tbody>
      </table>
    </div>
  )
}

function Block({ b }) {
  if (b.h3) return <h3><Inline text={b.h3} /></h3>
  if (b.p) return <p><Inline text={b.p} /></p>
  if (b.ul) return <ul>{b.ul.map((li, i) => <li key={i}><Inline text={li} /></li>)}</ul>
  if (b.num) return <ol className="q-steps">{b.num.map((li, i) => <li key={i}><Inline text={li} /></li>)}</ol>
  if (b.callout) return <div className="callout"><Inline text={b.callout} /></div>
  if (b.warn) return <div className="callout warn"><Inline text={b.warn} /></div>
  if (b.code) {
    const multi = b.py || b.go || b.ts
    const code = multi
      ? Object.fromEntries(Object.entries({ Java: b.code, Python: b.py, Go: b.go, TypeScript: b.ts }).filter(([, v]) => v))
      : b.code
    return <CodeSnippet code={code} lang={b.lang || 'text'} />
  }
  if (b.table) return <Table cols={b.table.cols} rows={b.table.rows} />
  if (b.bad || b.good) return (
    <div className="contrast">
      {b.bad && <div className="contrast-row bad"><XCircle size={15} /><code>{b.bad}</code></div>}
      {b.good && <div className="contrast-row good"><CheckCircle2 size={15} /><code>{b.good}</code></div>}
    </div>
  )
  return null
}

export default function InterviewQuestion() {
  const { kind, slug } = useParams()
  const kindMeta = KINDS.find(k => k.key === kind)
  if (!kindMeta) return <Navigate to="/interview" replace />
  const q = findQuestion(kind, slug)
  if (!q || q.status !== 'ready') return <Navigate to="/interview" replace />

  const list = QUESTIONS[kind] || []
  const idx = list.findIndex(x => x.slug === q.slug)
  const next = list.slice(idx + 1).find(x => x.status === 'ready')

  return (
    <AppShell crumbs={[{ label: 'Interview Questions', to: '/interview' }, { label: kind.toUpperCase(), to: '/interview' }, { label: q.title }]}>
      <Seo
        title={`${q.title} — ${kind.toUpperCase()} Interview Question & Solution | Lumintora`}
        description={`${q.summary} A full ${kind === 'lld' ? 'low-level design' : 'system design'} solution — asked at ${q.companies.join(', ')}. Requirements, design, code and follow-ups. Free, no sign-in.`}
        path={`/interview/${kind}/${q.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: q.title,
          about: kind === 'lld' ? 'Low-level / object-oriented design' : 'System design',
          keywords: [q.title, ...(q.companies || []), kind.toUpperCase(), 'interview question', 'system design', 'LLD', 'HLD'].join(', '),
          articleSection: kindMeta.title,
        }}
      />
      <Link to="/interview" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={14} /> All questions
      </Link>
      <div className="reader">
        <span className="eyebrow">{kind.toUpperCase()} · Interview question</span>
        <h1 style={{ fontSize: 30, letterSpacing: '-0.025em', margin: '12px 0 8px' }}>{q.title}</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 15, margin: '4px 0 0' }}>{q.summary}</p>
        <div style={{ display: 'flex', gap: 10, margin: '14px 0 6px', flexWrap: 'wrap' }}>
          <span className={`chip ${DIFF_CLASS[q.difficulty] || ''}`}>{q.difficulty}</span>
          <span className="chip"><Clock size={12} /> {q.minutes} min</span>
          <span className="chip"><Building2 size={12} /> {q.companies.join(' · ')}</span>
        </div>

        {q.sections.map((sec, i) => (
          <section key={i}>
            <h2>{sec.h}</h2>
            {sec.body.map((b, j) => <Block key={j} b={b} />)}
          </section>
        ))}

        <hr className="divider" style={{ marginTop: 34 }} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {kind === 'lld'
            ? <Link to="/lld" className="btn btn-primary">Learn the patterns behind this <ArrowRight size={15} /></Link>
            : <Link to="/hld" className="btn btn-primary">Study HLD foundations <ArrowRight size={15} /></Link>}
          {next && <Link to={`/interview/${kind}/${next.slug}`} className="btn btn-outline">Next: {next.title} <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </AppShell>
  )
}
