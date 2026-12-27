import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { SECTIONS, TOPICS, FLAGSHIP, topicCount, readyCount } from '../../lib/lld'
import {
  Boxes, ArrowRight, Layers, Shapes, Factory, Puzzle, Workflow, PenTool,
} from 'lucide-react'

const SECTION_ICON = {
  oop: Layers, solid: Shapes, creational: Factory, structural: Puzzle, behavioral: Workflow,
}

export default function LldStudio() {
  return (
    <AppShell crumbs={[{ label: 'LLD Workshop' }]}>
      <Seo
        title="LLD — Low-Level Design: SOLID & Design Patterns in 5 Languages | Lumintora"
        description="Learn low-level design (LLD): SOLID principles and the Gang of Four design patterns, each explained clearly with a working, verified example in Java, Python, Go, TypeScript and C++. Free, no sign-in."
        path="/lld"
      />
      <div className="pagehead">
        <span className="eyebrow">LLD Workshop</span>
        <h1>Low-level & object-oriented design</h1>
        <p className="lede">
          Learn the principles and patterns that make code changeable — then prove it.
          Every topic ships a clear explanation and a working example in five languages
          (Java, Python, Go, TypeScript, C++), each compiled and run so the output you
          see is real.
        </p>
      </div>

      {/* Flagship interactive challenge — the class designer */}
      <div className="ov-continue" style={{ marginBottom: 28 }}>
        <span className="chip accent"><Boxes size={13} /> Flagship challenge · {FLAGSHIP.target}</span>
        <h3>{FLAGSHIP.title}</h3>
        <p>{FLAGSHIP.blurb}</p>
        <div className="acts">
          <Link to="/lld/workshop" className="btn btn-primary"><PenTool size={15} /> Open class designer</Link>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontSize: 19 }}>Curriculum</h2>
        <span className="chip">{readyCount()} of {topicCount()} topics ready</span>
      </div>

      <div className="curr-grid">
        {SECTIONS.map(s => {
          const Icon = SECTION_ICON[s.key] || Boxes
          const list = TOPICS[s.key] || []
          const ready = list.filter(t => t.status === 'ready').length
          return (
            <Link key={s.key} to={`/lld/${s.key}`} className="card hover curr-card">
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
