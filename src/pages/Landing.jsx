import { Link } from 'react-router-dom'
import {
  Network, Boxes, BrainCircuit, ArrowRight, Check, Gauge, PenTool,
  GitBranch, ShieldCheck, Server, Cloud, Database, Zap, User,
} from 'lucide-react'
import { topicCount, readyCount, SECTIONS } from '../lib/hld'
import '../styles/app.css'

// A static, clearly-labelled preview of the architecture canvas — marketing
// illustration, not a working surface. The real thing lives behind sign-in.
function CanvasPreview() {
  const nodes = [
    { x: 12, y: 50, icon: User, label: 'Client', c: '#6e8bff' },
    { x: 36, y: 22, icon: Cloud, label: 'CDN', c: '#4ac2e0' },
    { x: 36, y: 78, icon: Server, label: 'API', c: '#a98bff' },
    { x: 64, y: 30, icon: Zap, label: 'Cache', c: '#e3b341' },
    { x: 64, y: 70, icon: Database, label: 'Postgres', c: '#5fd0a0' },
  ]
  const edges = [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4]]
  return (
    <div className="lp-canvasframe">
      <div className="bar">
        <span className="dot" /><span className="dot" /><span className="dot" />
        <span className="cap">url-shortener · target 50k RPS · deterministic grade</span>
      </div>
      <div style={{ position: 'relative', height: 300, background: 'var(--bg-ink)', backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '22px 22px' }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {edges.map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="var(--text-3)" strokeWidth="0.35" />
          ))}
        </svg>
        {nodes.map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: `${n.x}%`, top: `${n.y}%`, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: 7, padding: '7px 11px 7px 8px', borderRadius: 10, background: 'var(--bg-2)', border: '1px solid var(--border-2)', boxShadow: 'var(--shadow)' }}>
            <span style={{ width: 24, height: 24, borderRadius: 7, display: 'grid', placeItems: 'center', background: `color-mix(in srgb, ${n.c} 20%, var(--bg-ink))`, color: n.c }}><n.icon size={13} /></span>
            <span style={{ fontSize: 12, fontWeight: 550 }}>{n.label}</span>
          </div>
        ))}
        <div style={{ position: 'absolute', right: 14, bottom: 12, display: 'flex', gap: 8 }}>
          <span className="chip green"><Check size={12} /> 90k RPS</span>
          <span className="chip green">38 ms p99</span>
          <span className="chip green">99.95%</span>
        </div>
      </div>
    </div>
  )
}

const PILLARS = [
  { icon: Network, title: 'HLD Studio', live: true, desc: 'Structured curriculum plus a real architecture canvas graded against throughput, latency and failure.',
    items: ['Interactive component canvas', 'Deterministic design grading', 'Capacity calculator'] },
  { icon: Boxes, title: 'LLD Workshop', live: false, desc: 'Object modelling, SOLID and design patterns with executable class-design challenges in a sandbox.',
    items: ['Class & interface design', 'Design-pattern exercises', 'Code + test execution'] },
  { icon: BrainCircuit, title: 'AI/ML Systems', live: false, desc: 'The infrastructure around models: serving, retrieval, evaluation and production reliability.',
    items: ['RAG & vector retrieval', 'Model serving & scaling', 'LLM observability'] },
]

const STEPS = [
  { n: '01', title: 'Read the brief', desc: 'Real requirements and non-functional targets stated as numbers you can design against.' },
  { n: '02', title: 'Estimate capacity', desc: 'Turn the traffic figure into servers, storage and bandwidth with defensible arithmetic.' },
  { n: '03', title: 'Design on the canvas', desc: 'Lay out components and wire them — the way a senior engineer draws it on a whiteboard.' },
  { n: '04', title: 'Get graded & defend', desc: 'A deterministic model scores throughput, p99 and availability, then names what fails in production.' },
]

export default function Landing() {
  return (
    <div className="lp">
      <nav className="lp-nav">
        <Link to="/" className="brand"><span className="mark"><Network size={16} /></span> Lumintora</Link>
        <div className="links">
          <a href="#pillars">Pillars</a>
          <a href="#how">How it works</a>
        </div>
        <div className="spacer" />
        <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
        <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
      </nav>

      <div className="lp-wrap">
        <header className="lp-hero">
          <span className="eyebrow lp-eyebrow"><span className="chip accent"><Gauge size={12} /> Engineering mastery</span></span>
          <h1>Engineering systems.<br /><span className="hl">Not memorizing answers.</span></h1>
          <p>Lumintora is an interactive environment for designing, implementing and operating real software systems. Lay out architectures on a live canvas, defend your trade-offs, and build competency that transfers to production — graded deterministically, never faked.</p>
          <div className="acts">
            <Link to="/register" className="btn btn-primary btn-lg"><PenTool size={16} /> Start designing</Link>
            <Link to="/login" className="btn btn-outline btn-lg">I have an account <ArrowRight size={16} /></Link>
          </div>
          <div className="meta">
            <div><b>3</b> engineering pillars</div>
            <div><b>{SECTIONS.length}</b> HLD curriculum sections</div>
            <div><b>{readyCount()}/{topicCount()}</b> interactive topics live</div>
          </div>
        </header>

        <CanvasPreview />

        <section className="lp-sec" id="pillars">
          <h2>Three first-class engineering disciplines.</h2>
          <p className="sub">Not a grab-bag of tutorials. Each pillar is a serious curriculum paired with hands-on work that is graded on real engineering quality.</p>
          <div className="lp-pillars">
            {PILLARS.map(p => (
              <div key={p.title} className="lp-pillar">
                <span className="ico"><p.icon size={20} /></span>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {p.title}
                  {p.live ? <span className="chip green">Live</span> : <span className="chip">Soon</span>}
                </h3>
                <p>{p.desc}</p>
                <ul>{p.items.map(it => <li key={it}><Check size={14} /> {it}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-sec" id="how">
          <h2>The challenge lifecycle.</h2>
          <p className="sub">Every challenge runs the loop a real design review runs — from requirements to a trade-off defence.</p>
          <div className="lp-steps">
            {STEPS.map(s => (
              <div key={s.n} className="lp-step">
                <span className="n">{s.n}</span>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-cta">
          <h2>Design your first system in minutes.</h2>
          <p>Open the architecture canvas, lay out a URL shortener for 50,000 requests a second, and see how your design holds up.</p>
          <div className="acts">
            <Link to="/register" className="btn btn-primary btn-lg">Create an account</Link>
            <Link to="/login" className="btn btn-outline btn-lg">Sign in</Link>
          </div>
        </section>

        <footer className="lp-foot">
          <div className="row">
            <span className="brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, color: 'var(--text-2)', fontWeight: 600 }}>
              <span className="mark" style={{ width: 22, height: 22 }}><Network size={13} /></span> Lumintora
            </span>
            <div style={{ display: 'flex', gap: 18 }}>
              <Link to="/privacy">Privacy</Link>
              <Link to="/terms">Terms</Link>
              <Link to="/login">Sign in</Link>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>Engineering systems, not answers. © {new Date().getFullYear()} Lumintora.</div>
        </footer>
      </div>
    </div>
  )
}
