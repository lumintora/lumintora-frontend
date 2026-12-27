import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { SECTIONS, TOPICS, LANGS, findTopic } from '../../lib/lld'
import {
  ArrowRight, ArrowLeft, Clock, CheckCircle2, Hammer, Terminal, Copy, Check,
  XCircle, Tag,
} from 'lucide-react'

/* Minimal inline renderer: **bold** and `code`. Content is author-controlled
   (lib/lld.js), never user input, so this stays deliberately small. */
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

function Block({ b }) {
  if (b.h3) return <h3><Inline text={b.h3} /></h3>
  if (b.p) return <p><Inline text={b.p} /></p>
  if (b.ul) return <ul>{b.ul.map((li, i) => <li key={i}><Inline text={li} /></li>)}</ul>
  if (b.callout) return <div className="callout"><Inline text={b.callout} /></div>
  if (b.warn) return <div className="callout warn"><Inline text={b.warn} /></div>
  if (b.bad || b.good) return (
    <div className="contrast">
      {b.bad && <div className="contrast-row bad"><XCircle size={15} /><code>{b.bad}</code></div>}
      {b.good && <div className="contrast-row good"><CheckCircle2 size={15} /><code>{b.good}</code></div>}
    </div>
  )
  return null
}

function CodeExample({ code, output }) {
  const [lang, setLang] = useState(LANGS.find(l => code[l]) || LANGS[0])
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code[lang]); setCopied(true); setTimeout(() => setCopied(false), 1400) } catch {}
  }
  return (
    <div className="code-example">
      <div className="code-tabs" role="tablist">
        {LANGS.filter(l => code[l]).map(l => (
          <button key={l} role="tab" aria-selected={l === lang}
            className={`code-tab ${l === lang ? 'active' : ''}`} onClick={() => setLang(l)}>{l}</button>
        ))}
        <button className="code-copy" onClick={copy} aria-label="Copy code">
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-body"><code>{code[lang]}</code></pre>
      {output && (
        <div className="code-out">
          <div className="code-out-h"><Terminal size={12} /> Output <span className="code-out-tag">verified · identical across all {LANGS.length} languages</span></div>
          <pre>{output}</pre>
        </div>
      )}
    </div>
  )
}

function SectionList({ section }) {
  const list = TOPICS[section.key] || []
  return (
    <AppShell crumbs={[{ label: 'LLD Workshop', to: '/lld' }, { label: section.title }]}>
      <Seo
        title={`${section.title} — Low-Level Design (LLD) | Lumintora`}
        description={`${section.blurb} Each topic includes a working example in Java, Python, Go, TypeScript and C++.`}
        path={`/lld/${section.key}`}
      />
      <div className="pagehead">
        <span className="eyebrow">LLD · {section.title}</span>
        <h1>{section.title}</h1>
        <p className="lede">{section.blurb}</p>
      </div>
      <div className="topic-list">
        {list.map((t, i) => {
          const ready = t.status === 'ready'
          const Row = ready ? Link : 'div'
          return (
            <Row key={t.key} to={ready ? `/lld/${section.key}/${t.key}` : undefined}
              className="topic-row" style={!ready ? { opacity: 0.72, cursor: 'default' } : undefined}>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <span className="body">
                <b>{t.title}</b>
                <small>{t.summary}</small>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                <span className="chip"><Clock size={12} /> {t.minutes}m</span>
                {ready
                  ? <span className="chip green"><CheckCircle2 size={12} /> Ready</span>
                  : <span className="chip"><Hammer size={12} /> In build</span>}
                {ready && <ArrowRight size={15} color="var(--text-3)" />}
              </span>
            </Row>
          )
        })}
      </div>
    </AppShell>
  )
}

function Reader({ section, topic }) {
  const list = TOPICS[section.key] || []
  const idx = list.findIndex(t => t.key === topic.key)
  const next = list.slice(idx + 1).find(t => t.status === 'ready')
  return (
    <AppShell crumbs={[{ label: 'LLD Workshop', to: '/lld' }, { label: section.title, to: `/lld/${section.key}` }, { label: topic.title }]}>
      <Seo
        title={`${topic.title} — explained with code in Java, Python, Go, TypeScript & C++ | Lumintora`}
        description={`${topic.summary} A clear explanation of ${topic.title} with a working, verified example in five languages. Free LLD learning, no sign-in.`}
        path={`/lld/${section.key}/${topic.key}`}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org', '@type': 'TechArticle',
          headline: topic.title, about: 'Low-level / object-oriented design',
          keywords: [topic.title, ...(topic.tags || []), 'LLD', 'design pattern', 'SOLID'].join(', '),
        }}
      />
      <Link to={`/lld/${section.key}`} className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={14} /> {section.title}
      </Link>
      <div className="reader">
        <span className="eyebrow">{section.title}</span>
        <h1 style={{ fontSize: 30, letterSpacing: '-0.025em', margin: '12px 0 8px' }}>{topic.title}</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 15, margin: '4px 0 0' }}>{topic.summary}</p>
        <div style={{ display: 'flex', gap: 10, margin: '14px 0 6px', flexWrap: 'wrap' }}>
          <span className="chip"><Clock size={12} /> {topic.minutes} min</span>
          {(topic.tags || []).map(t => <span key={t} className="chip accent"><Tag size={11} /> {t}</span>)}
        </div>

        {topic.sections.map((sec, i) => (
          <section key={i}>
            <h2>{sec.h}</h2>
            {sec.body.map((b, j) => <Block key={j} b={b} />)}
          </section>
        ))}

        {topic.code && (
          <section>
            <h2>Live example</h2>
            <p>The same design in five languages. Each program is compiled and run by <code>npm run verify:lld</code>, which asserts they all print the exact Output below — byte-for-byte identical across every language.</p>
            <CodeExample code={topic.code} output={topic.output} />
          </section>
        )}

        <hr className="divider" style={{ marginTop: 34 }} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/lld/workshop" className="btn btn-primary">Practise in the class designer <ArrowRight size={15} /></Link>
          {next && <Link to={`/lld/${section.key}/${next.key}`} className="btn btn-outline">Next: {next.title} <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </AppShell>
  )
}

export default function LldTopic() {
  const { section: sectionKey, topic: topicKey } = useParams()
  const section = SECTIONS.find(s => s.key === sectionKey)
  if (!section) return <Navigate to="/lld" replace />
  if (!topicKey) return <SectionList section={section} />
  const topic = findTopic(sectionKey, topicKey)
  if (!topic || topic.status !== 'ready') return <Navigate to={`/lld/${sectionKey}`} replace />
  return <Reader section={section} topic={topic} />
}
