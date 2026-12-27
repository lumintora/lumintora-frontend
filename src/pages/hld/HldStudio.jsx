import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { SECTIONS, TOPICS, FLAGSHIP, topicCount, readyCount } from '../../lib/hld'
import {
  Network, PenTool, Gauge, ArrowRight, Layers, Boxes, GitBranch,
  ShieldCheck, Workflow, Server,
} from 'lucide-react'

const SECTION_ICON = {
  foundations: Layers, capacity: Gauge, architecture: Server,
  distributed: GitBranch, reliability: ShieldCheck, advanced: Workflow,
}

export default function HldStudio() {
  return (
    <AppShell crumbs={[{ label: 'HLD Studio' }]}>
      <Seo
        title="HLD — High-Level System Design: Curriculum & Architecture Canvas | Lumintora"
        description="Learn high-level design (HLD) and system design: capacity estimation, scalable architecture, distributed systems and reliability — then prove it on a live architecture canvas graded by a deterministic model. Free, no sign-in."
        path="/hld"
      />
      <div className="pagehead">
        <span className="eyebrow">HLD Studio</span>
        <h1>High-level system design</h1>
        <p className="lede">
          Work through a structured curriculum, then prove it on a real architecture canvas:
          lay out components, wire them, and have the design graded against throughput, latency
          and failure by a deterministic model with documented assumptions.
        </p>
      </div>

      {/* Flagship interactive challenge */}
      <div className="ov-continue" style={{ marginBottom: 28 }}>
        <span className="chip accent"><Gauge size={13} /> Flagship challenge · {FLAGSHIP.target}</span>
        <h3>{FLAGSHIP.title}</h3>
        <p>{FLAGSHIP.blurb}</p>
        <div className="acts">
          <Link to="/hld/canvas" className="btn btn-primary"><PenTool size={15} /> Open architecture canvas</Link>
          <Link to="/hld/calc" className="btn btn-outline"><Gauge size={15} /> Capacity calculator</Link>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontSize: 19 }}>Curriculum</h2>
        <span className="chip">{readyCount()} of {topicCount()} topics interactive</span>
      </div>

      <div className="curr-grid">
        {SECTIONS.map(s => {
          const Icon = SECTION_ICON[s.key] || Boxes
          const list = TOPICS[s.key] || []
          const ready = list.filter(t => t.status === 'ready').length
          return (
            <Link key={s.key} to={`/hld/${s.key}`} className="card hover curr-card">
              <span className="ico"><Icon size={19} /></span>
              <h3>{s.title}</h3>
              <p>{s.blurb}</p>
              <div className="foot">
                <span>{list.length} topics</span>
                <span>·</span>
                <span style={{ color: ready ? 'var(--green)' : 'var(--text-3)' }}>{ready} ready</span>
                <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
              </div>
            </Link>
          )
        })}
      </div>
    </AppShell>
  )
}
