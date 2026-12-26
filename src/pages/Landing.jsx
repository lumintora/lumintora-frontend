import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Network, Boxes, BrainCircuit, FlaskConical, Swords, ArrowRight, Check, X,
  Gauge, PenTool, Plus, Sparkles,
} from 'lucide-react'
import { topicCount, readyCount, SECTIONS } from '../lib/hld'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { CanvasViz, ClassViz, PipelineViz, IncidentViz, ArenaViz } from '../components/landing/Visuals'
import '../styles/app.css'

const TABS = [
  { id: 'hld', tag: 'HLD Studio', c: 'var(--accent)', Icon: Network, Viz: CanvasViz,
    title: 'Design architectures on a graded canvas',
    desc: 'Lay out services, caches, queues and datastores, wire them, and have the design graded against throughput, p99 latency and single-node failure.',
    items: ['Interactive component canvas', 'Deterministic grading, never a vibe', 'Capacity calculator + version history'] },
  { id: 'lld', tag: 'LLD Workshop', c: 'var(--cyan)', Icon: Boxes, Viz: ClassViz,
    title: 'Model objects, then defend the design',
    desc: 'Build classes, members and relationships, then get a deterministic SOLID critique that catches god classes, missing abstractions and the strategy shape.',
    items: ['Class & relationship designer', 'SOLID / object-modelling critique', 'A score you can actually improve'] },
  { id: 'aiml', tag: 'AI/ML Systems', c: 'var(--green)', Icon: BrainCircuit, Viz: PipelineViz,
    title: 'The infrastructure around the model',
    desc: 'Study the real stacks behind RAG, serving, agents and training — the components, the decisions, and the failure modes that decide production survival.',
    items: ['RAG & retrieval architecture', 'Serving, scaling & cost', 'Agents, evaluation & reliability'] },
  { id: 'labs', tag: 'Engineering Labs', c: 'var(--rose)', Icon: FlaskConical, Viz: IncidentViz,
    title: 'Operate systems under real failure',
    desc: 'Walk into a failing production system, apply mitigations, and watch deterministic metrics resolve back inside their SLOs.',
    items: ['Fault-injection scenarios', 'Mitigations mapped to metrics', 'Reproducible outcomes'] },
  { id: 'arena', tag: 'Design Arena', c: 'var(--amber)', Icon: Swords, Viz: ArenaViz,
    title: 'Trade-offs against the clock',
    desc: 'Timed, progressive design-decision challenges that score the reasoning an interviewer actually probes — with a real explanation every time.',
    items: ['Warm-up → Interview → Senior', 'Per-competency scoring', 'An explanation after every call'] },
]

const TICKER = ['URL shortener', 'Rate limiter', 'RAG pipeline', 'Cache stampede', 'Payment idempotency', 'Multi-region failover', 'Queue backlog', 'Elevator system']

const STEPS = [
  { n: '1', title: 'Read the brief', desc: 'Requirements and non-functional targets stated as numbers you can design against.' },
  { n: '2', title: 'Estimate capacity', desc: 'Turn the traffic figure into servers, storage and bandwidth with defensible arithmetic.' },
  { n: '3', title: 'Design & implement', desc: 'Lay it out on the canvas or model the classes — the way a senior engineer works.' },
  { n: '4', title: 'Get graded & defend', desc: 'A deterministic model scores it and names exactly how it fails in production.' },
]

const FAQ = [
  { q: 'How is Lumintora different from LeetCode or interview-prep sites?', a: 'Those train you to recognise patterns and recall answers. Lumintora makes you design, implement and operate real systems, then grades the result deterministically and makes you defend the trade-offs — the work itself, not a memorised solution.' },
  { q: 'What does “deterministic grading” mean?', a: 'Every evaluation comes from a documented model with fixed assumptions. The same design always produces the same throughput, latency and availability figures — there is no black-box score and nothing is fabricated.' },
  { q: 'Do I need to install anything?', a: 'No. Everything — the architecture canvas, the class designer, the incident simulator and the timed arena — runs in the browser.' },
  { q: 'Is it free to start?', a: 'Yes. Create an account and open the architecture canvas immediately; no card required.' },
  { q: 'Which disciplines are covered?', a: 'High-level system design (HLD), low-level / object-oriented design (LLD) and production AI/ML systems, plus hands-on reliability labs and timed interview-style challenges.' },
]

export default function Landing() {
  const [tab, setTab] = useState('hld')
  const active = TABS.find(t => t.id === tab)
  const Viz = active.Viz

  return (
    <div className="lp">
      <div className="lp-ticker">
        <div className="track">
          {[0, 1].map(dup => (
            <span key={dup} style={{ display: 'inline-flex' }}>
              {TICKER.map((t, i) => <span key={`${dup}-${i}`}><span className="dot">◆</span> Build: {t}</span>)}
            </span>
          ))}
        </div>
      </div>

      <nav className="lp-nav">
        <Link to="/" className="brand" aria-label="Lumintora"><Logo size={26} dark="var(--text-2)" surface="var(--bg)" /></Link>
        <div className="links"><a href="#workspaces">Workspaces</a><a href="#how">How it works</a><a href="#faq">FAQ</a></div>
        <div className="spacer" />
        <ThemeToggle />
        <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
        <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
      </nav>

      <div className="lp-wrap">
        {/* Asymmetric hero: editorial copy + live product */}
        <header className="lp-hero2">
          <div className="copy">
            <span className="eyebrow"><span className="chip accent"><Gauge size={12} /> Precision engineering atelier</span></span>
            <h1>Engineering Systems.<br /><span className="hl">Not Memorizing Answers.</span></h1>
            <p>Develop the ability to design, implement and reason about production-grade software systems through realistic engineering challenges — graded deterministically, never faked.</p>
            <div className="acts">
              <Link to="/register" className="btn btn-primary btn-lg"><PenTool size={16} /> Explore Engineering</Link>
              <a href="#workspaces" className="btn btn-outline btn-lg">Explore the Curriculum <ArrowRight size={16} /></a>
            </div>
            <div className="hchips">
              <span className="chip">3 disciplines</span>
              <span className="chip">5 workspaces</span>
              <span className="chip">{readyCount()}/{topicCount()} HLD topics live</span>
            </div>
          </div>
          <div><CanvasViz /></div>
        </header>

        {/* Interactive tabbed showcase */}
        <section className="lp-show" id="workspaces">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <h2 style={{ fontSize: 'clamp(26px,4vw,36px)', letterSpacing: '-0.03em' }}>One environment. Five workspaces.</h2>
            <p className="sub" style={{ margin: '12px auto 0' }}>Switch between the real surfaces — each is interactive, and graded the same honest way.</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="lp-tabs">
              {TABS.map(t => (
                <button key={t.id} className={`lp-tab ${t.id === tab ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                  <t.Icon size={15} /> {t.tag}
                </button>
              ))}
            </div>
          </div>
          <div className="lp-show-body">
            <div className="lp-show-copy">
              <span className="chip" style={{ color: active.c, marginBottom: 14 }}><active.Icon size={13} /> {active.tag}</span>
              <h3>{active.title}</h3>
              <p>{active.desc}</p>
              <ul>{active.items.map(it => <li key={it}><Check size={15} color={active.c} /> {it}</li>)}</ul>
              <Link to="/register" className="btn btn-outline go">Open {active.tag} <ArrowRight size={15} /></Link>
            </div>
            <div><Viz /></div>
          </div>
        </section>

        {/* Comparison */}
        <section className="lp-sec">
          <h2>Why it sticks.</h2>
          <p className="sub">The difference between recognising an answer and being able to build the system.</p>
          <div className="lp-compare">
            <div className="lp-comp">
              <h4><X size={16} color="var(--rose)" /> Interview-prep platforms</h4>
              <ul>
                <li><X size={15} color="var(--rose)" /> Memorise patterns and recall canned answers</li>
                <li><X size={15} color="var(--rose)" /> Static multiple-choice, no real artifact</li>
                <li><X size={15} color="var(--rose)" /> No feedback on how a design fails in production</li>
                <li><X size={15} color="var(--rose)" /> Skills evaporate the week after the interview</li>
              </ul>
            </div>
            <div className="lp-comp good">
              <h4><Sparkles size={16} color="var(--accent-ink)" /> Lumintora</h4>
              <ul>
                <li><Check size={15} color="var(--green)" /> Design, implement and operate real systems</li>
                <li><Check size={15} color="var(--green)" /> A persistent artifact you build and revise</li>
                <li><Check size={15} color="var(--green)" /> Deterministic grading + failure-mode feedback</li>
                <li><Check size={15} color="var(--green)" /> Competency that transfers straight to the job</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Lifecycle timeline */}
        <section className="lp-sec" id="how">
          <h2>The challenge lifecycle.</h2>
          <p className="sub">Every challenge runs the loop a real design review runs.</p>
          <div className="lp-tl">
            {STEPS.map(s => (
              <div key={s.n} className="lp-tl-step">
                <div className="lp-tl-num">{s.n}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-sec" id="faq">
          <h2 style={{ textAlign: 'center' }}>Questions, answered.</h2>
          <div className="lp-faq">
            {FAQ.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>{f.q} <Plus size={18} className="ic" /></summary>
                <div className="ans">{f.a}</div>
              </details>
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
