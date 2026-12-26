import { Link } from 'react-router-dom'
import {
  Network, Boxes, BrainCircuit, FlaskConical, Swords, ArrowRight, Check,
  Gauge, PenTool,
} from 'lucide-react'
import { topicCount, readyCount, SECTIONS } from '../lib/hld'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { CanvasViz, ClassViz, PipelineViz, IncidentViz, ArenaViz } from '../components/landing/Visuals'
import '../styles/app.css'

const FEATURES = [
  { tag: 'HLD Studio', c: 'var(--accent)', Icon: Network, to: '/register', rev: false, Viz: CanvasViz,
    title: 'Design architectures on a graded canvas',
    desc: 'Lay out services, caches, queues and datastores on a real canvas, wire them, and have the design graded against throughput, p99 latency and single-node failure by a deterministic model.',
    items: ['Interactive component canvas', 'Reproducible grading — never a vibe', 'Capacity calculator + version history'] },
  { tag: 'LLD Workshop', c: 'var(--cyan)', Icon: Boxes, to: '/register', rev: true, Viz: ClassViz,
    title: 'Model objects, then defend the design',
    desc: 'Build classes, members and relationships, then get a deterministic SOLID and object-modelling critique that catches god classes, missing abstractions and the strategy shape.',
    items: ['Class & relationship designer', 'SOLID / object-modelling critique', 'A score you can actually improve'] },
  { tag: 'AI/ML Systems', c: 'var(--green)', Icon: BrainCircuit, to: '/register', rev: false, Viz: PipelineViz,
    title: 'The infrastructure around the model',
    desc: 'Study the real stacks behind RAG, model serving, agent runtimes and training pipelines — the components, the key decisions, and the failure modes that decide production survival.',
    items: ['RAG & retrieval architecture', 'Serving, scaling & cost', 'Agents, evaluation & reliability'] },
  { tag: 'Engineering Labs', c: 'var(--rose)', Icon: FlaskConical, to: '/register', rev: true, Viz: IncidentViz,
    title: 'Operate systems under real failure',
    desc: 'Walk into a failing production system — database bottleneck, cache stampede, queue backlog — apply mitigations, and watch deterministic metrics resolve back inside their SLOs.',
    items: ['Fault-injection scenarios', 'Mitigations mapped to metrics', 'Deterministic, reproducible outcomes'] },
  { tag: 'Design Arena', c: 'var(--amber)', Icon: Swords, to: '/register', rev: false, Viz: ArenaViz,
    title: 'Trade-offs against the clock',
    desc: 'Timed, progressive design-decision challenges that score the reasoning an interviewer actually probes — with a real explanation of why the strong answer wins, every time.',
    items: ['Warm-up → Interview → Senior', 'Per-competency scoring', 'An explanation after every call'] },
]

const STEPS = [
  { n: '01', title: 'Read the brief', desc: 'Real requirements and non-functional targets, stated as numbers you can design against.' },
  { n: '02', title: 'Estimate capacity', desc: 'Turn the traffic figure into servers, storage and bandwidth with defensible arithmetic.' },
  { n: '03', title: 'Design & implement', desc: 'Lay it out on the canvas, or model the classes — the way a senior engineer actually works.' },
  { n: '04', title: 'Get graded & defend', desc: 'A deterministic model scores the design and names exactly how it would fail in production.' },
]

export default function Landing() {
  return (
    <div className="lp">
      <nav className="lp-nav">
        <Link to="/" className="brand" aria-label="Lumintora"><Logo size={26} dark="var(--text-2)" surface="var(--bg)" /></Link>
        <div className="links"><a href="#workspaces">Workspaces</a><a href="#how">How it works</a></div>
        <div className="spacer" />
        <ThemeToggle />
        <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
        <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
      </nav>

      <div className="lp-wrap">
        <header className="lp-hero">
          <span className="eyebrow"><span className="chip accent"><Gauge size={12} /> Precision engineering atelier</span></span>
          <h1>Engineering Systems.<br /><span className="hl">Not Memorizing Answers.</span></h1>
          <p>Develop the ability to design, implement and reason about production-grade software systems through realistic engineering challenges — graded deterministically, never faked.</p>
          <div className="acts">
            <Link to="/register" className="btn btn-primary btn-lg"><PenTool size={16} /> Explore Engineering</Link>
            <a href="#workspaces" className="btn btn-outline btn-lg">Explore the Curriculum <ArrowRight size={16} /></a>
          </div>
        </header>

        <CanvasViz />

        <div className="lp-numbers">
          <div><b>3</b><span>engineering disciplines</span></div>
          <div><b>5</b><span>interactive workspaces</span></div>
          <div><b>{SECTIONS.length}</b><span>HLD curriculum sections</span></div>
          <div><b>{readyCount()}/{topicCount()}</b><span>HLD topics live</span></div>
        </div>

        <div id="workspaces">
          {FEATURES.map(f => {
            const Viz = f.Viz
            return (
              <section key={f.tag} className={`lp-feature ${f.rev ? 'rev' : ''}`}>
                <div className="lp-feature-copy">
                  <span className="tag" style={{ color: f.c }}><f.Icon size={13} /> {f.tag}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                  <ul>{f.items.map(it => <li key={it}><Check size={15} color={f.c} /> {it}</li>)}</ul>
                  <Link to={f.to} className="btn btn-outline go">Explore {f.tag} <ArrowRight size={15} /></Link>
                </div>
                <div><Viz /></div>
              </section>
            )
          })}
        </div>

        <section className="lp-sec" id="how">
          <h2>The challenge lifecycle.</h2>
          <p className="sub">Every challenge runs the loop a real design review runs — from requirements to a trade-off defence.</p>
          <div className="lp-steps">
            {STEPS.map(s => <div key={s.n} className="lp-step"><span className="n">{s.n}</span><h4>{s.title}</h4><p>{s.desc}</p></div>)}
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
      </div>

      <footer className="lp-foot2">
        <div className="lp-wrap">
          <div className="cols">
            <div className="about">
              <Logo size={24} dark="var(--text-2)" surface="var(--bg)" />
              <p>An interactive engineering mastery environment. Design, implement and operate real production systems — not memorized answers.</p>
            </div>
            <div><h5>Workspaces</h5><Link to="/register">HLD Studio</Link><Link to="/register">LLD Workshop</Link><Link to="/register">AI/ML Systems</Link></div>
            <div><h5>Practice</h5><Link to="/register">Engineering Labs</Link><Link to="/register">Design Arena</Link><a href="#how">How it works</a></div>
            <div><h5>Company</h5><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/login">Sign in</Link></div>
          </div>
          <div className="bar"><span>© {new Date().getFullYear()} Lumintora</span><span>Engineering systems, not answers.</span></div>
        </div>
      </footer>
    </div>
  )
}
