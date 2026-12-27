import { useParams, Link, Navigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { SECTIONS, TOPICS, findTopic } from '../../lib/hld'
import { ArrowRight, ArrowLeft, Clock, Lock, CheckCircle2, Hammer, BookOpen } from 'lucide-react'

// Minimal inline renderer: **bold** and `code`. Content is author-controlled
// (lib/hld.js), never user input, so this stays deliberately small.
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
  if (b.formula) return <pre className="formula">{b.formula}</pre>
  if (b.callout) return <div className="callout"><Inline text={b.callout} /></div>
  if (b.warn) return <div className="callout warn"><Inline text={b.warn} /></div>
  return null
}

function SectionList({ section }) {
  const list = TOPICS[section.key] || []
  return (
    <AppShell crumbs={[{ label: 'HLD Studio', to: '/hld' }, { label: section.title }]}>
      <Seo
        title={`${section.title} — High-Level / System Design (HLD) | Lumintora`}
        description={`${section.blurb}`}
        path={`/hld/${section.key}`}
      />
      <div className="pagehead">
        <span className="eyebrow">HLD · {section.title}</span>
        <h1>{section.title}</h1>
        <p className="lede">{section.blurb}</p>
      </div>
      <div className="topic-list">
        {list.map((t, i) => {
          const ready = t.status === 'ready'
          const Row = ready ? Link : 'div'
          return (
            <Row key={t.key} to={ready ? `/hld/${section.key}/${t.key}` : undefined}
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
    <AppShell crumbs={[{ label: 'HLD Studio', to: '/hld' }, { label: section.title, to: `/hld/${section.key}` }, { label: topic.title }]}>
      <Seo
        title={`${topic.title} — System Design (HLD) explained | Lumintora`}
        description={`${topic.summary || topic.title}. A clear high-level / system design explanation. Free HLD learning, no sign-in.`}
        path={`/hld/${section.key}/${topic.key}`}
        type="article"
      />
      <Link to={`/hld/${section.key}`} className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={14} /> {section.title}
      </Link>
      <div className="reader">
        <span className="eyebrow">{section.title}</span>
        <h1 style={{ fontSize: 30, letterSpacing: '-0.025em', margin: '12px 0 8px' }}>{topic.title}</h1>
        <div style={{ display: 'flex', gap: 10, margin: '14px 0 6px', flexWrap: 'wrap' }}>
          <span className="chip"><Clock size={12} /> {topic.minutes} min</span>
          {topic.prereqs?.length > 0 && (
            <span className="chip"><Lock size={12} /> Prereq: {topic.prereqs.join(', ')}</span>
          )}
        </div>

        {topic.sections.map((sec, i) => (
          <section key={i}>
            <h2>{sec.h}</h2>
            {sec.body.map((b, j) => <Block key={j} b={b} />)}
          </section>
        ))}

        <hr className="divider" style={{ marginTop: 34 }} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {section.key === 'capacity'
            ? <Link to="/hld/calc" className="btn btn-primary">Try the capacity calculator <ArrowRight size={15} /></Link>
            : <Link to="/hld/canvas" className="btn btn-primary">Apply it on the canvas <ArrowRight size={15} /></Link>}
          {next && <Link to={`/hld/${section.key}/${next.key}`} className="btn btn-outline">Next: {next.title} <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </AppShell>
  )
}

export default function HldTopic() {
  const { section: sectionKey, topic: topicKey } = useParams()
  const section = SECTIONS.find(s => s.key === sectionKey)
  if (!section) return <Navigate to="/hld" replace />
  if (!topicKey) return <SectionList section={section} />
  const topic = findTopic(sectionKey, topicKey)
  if (!topic || topic.status !== 'ready') return <Navigate to={`/hld/${sectionKey}`} replace />
  return <Reader section={section} topic={topic} />
}
