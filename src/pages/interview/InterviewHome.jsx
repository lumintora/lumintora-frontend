import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { KINDS, QUESTIONS, questionCount, readyQuestionCount } from '../../lib/interview'
import { Building2, Clock, ArrowRight, CheckCircle2, Hammer } from 'lucide-react'

const DIFF_CLASS = { Easy: 'green', Medium: 'amber', Hard: 'rose' }

function QuestionRow({ q }) {
  const ready = q.status === 'ready'
  const Row = ready ? Link : 'div'
  return (
    <Row to={ready ? `/interview/${q.kind}/${q.slug}` : undefined}
      className="topic-row" style={!ready ? { opacity: 0.72, cursor: 'default' } : undefined}>
      <span className="body">
        <b>{q.title}</b>
        <small>{q.summary}</small>
        <span className="q-companies"><Building2 size={11} /> {q.companies.join(' · ')}</span>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span className={`chip ${DIFF_CLASS[q.difficulty] || ''}`}>{q.difficulty}</span>
        <span className="chip"><Clock size={12} /> {q.minutes}m</span>
        {ready
          ? <span className="chip green"><CheckCircle2 size={12} /> Solved</span>
          : <span className="chip"><Hammer size={12} /> In build</span>}
        {ready && <ArrowRight size={15} color="var(--text-3)" />}
      </span>
    </Row>
  )
}

export default function InterviewHome() {
  return (
    <AppShell crumbs={[{ label: 'Interview Questions' }]}>
      <Seo
        title="Top MNC LLD & HLD Interview Questions with Solutions — Lumintora"
        description="Low-level design (LLD) and system design (HLD) interview questions asked at Amazon, Google, Meta, Microsoft, Uber and more — each with a full, structured solution: requirements, APIs, data models, architecture and follow-ups. Free, no sign-in."
        path="/interview"
      />
      <div className="pagehead">
        <span className="eyebrow">Interview Questions</span>
        <h1>Top MNC LLD & HLD questions — fully solved</h1>
        <p className="lede">
          The design questions actually asked at Amazon, Google, Meta, Microsoft, Uber and others —
          each worked through the way an interviewer wants to hear it: clarify requirements, estimate
          scale, design the APIs and data model, lay out the architecture, then handle the follow-ups.
          Free to read, no sign-in.
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <span />
        <span className="chip">{readyQuestionCount()} of {questionCount()} solved</span>
      </div>

      {KINDS.map(kind => (
        <section key={kind.key} style={{ marginBottom: 34 }}>
          <h2 style={{ fontSize: 19, marginBottom: 4 }}>{kind.title}</h2>
          <p style={{ color: 'var(--text-2)', fontSize: 14, margin: '0 0 14px', maxWidth: '70ch' }}>{kind.blurb}</p>
          <div className="topic-list">
            {(QUESTIONS[kind.key] || []).map(q => <QuestionRow key={q.slug} q={q} />)}
          </div>
        </section>
      ))}
    </AppShell>
  )
}
