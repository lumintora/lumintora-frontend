import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Network, Boxes, BrainCircuit, FileQuestion, ArrowRight, Check, X,
  Sparkles, Building2, Plus, Clock, Code2,
} from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import Seo from '../components/Seo'
import { HeroSketch, Squiggle, DoodleArrow } from '../components/landing/Sketches'
import { readyCount as lldReady } from '../lib/lld'
import { readyCount as hldReady } from '../lib/hld'
import { QUESTIONS, readyQuestionCount } from '../lib/interview'
import '../styles/app.css'

const PILLARS = [
  { to: '/hld', Icon: Network, c: 'var(--accent)', title: 'HLD Studio',
    desc: 'High-level system design — capacity estimation, scalable architecture, and a live architecture canvas graded by a deterministic model.' },
  { to: '/lld', Icon: Boxes, c: 'var(--cyan)', title: 'LLD Workshop',
    desc: 'SOLID principles and design patterns, each with a working, verified example in Java, Python, Go, TypeScript and C++.' },
  { to: '/ai-systems', Icon: BrainCircuit, c: 'var(--green)', title: 'AI/ML Systems',
    desc: 'Production ML architecture — RAG, model serving, agents and training: the real stacks, decisions and failure modes.' },
  { to: '/interview', Icon: FileQuestion, c: 'var(--amber)', title: 'Interview Questions',
    desc: 'Top MNC LLD & HLD questions, each worked through in full — requirements, APIs, data model, architecture, follow-ups.' },
]

const DIFF_CLASS = { Easy: 'green', Medium: 'amber', Hard: 'rose' }

const FAQ = [
  { q: 'Do I need to sign in?', a: 'No. Every learning surface — HLD, LLD, AI/ML systems and all the solved interview questions, plus the interactive tools — is free to read and use without an account.' },
  { q: 'How is this different from LeetCode / interview-prep sites?', a: 'Those train you to recall patterns. Lumintora teaches you to design and reason about real systems, with worked solutions, verified multi-language code, and deterministic grading on the interactive tools.' },
  { q: 'Is the code real?', a: 'Yes. Every LLD example is compiled and run in five languages (Java, Python, Go, TypeScript, C++) and must produce identical output — the output you see is verified, not hand-written.' },
  { q: 'Which topics are covered?', a: 'High-level system design (HLD), low-level / object-oriented design (LLD), production AI/ML systems, and the LLD + HLD design questions asked at Amazon, Google, Meta, Microsoft, Uber and more.' },
]

export default function Landing() {
  const questions = [...QUESTIONS.hld, ...QUESTIONS.lld].filter(q => q.status === 'ready')

  return (
    <div className="lp">
      <Seo
        title="Lumintora — Learn HLD, LLD & AI/ML System Design (Free, No Sign-in)"
        description="Learn high-level (HLD) and low-level (LLD) system design and AI/ML systems with clear explanations, verified code in 5 languages, and top MNC interview questions fully solved. Free, no sign-in."
        path="/"
      />

      <nav className="lz-nav">
        <div className="lz-nav-inner">
          <Link to="/" className="brand" aria-label="Lumintora"><Logo size={26} dark="var(--text-2)" surface="var(--bg)" /></Link>
          <div className="links">
            <Link to="/hld">HLD</Link><Link to="/lld">LLD</Link><Link to="/ai-systems">AI/ML</Link><Link to="/interview">Interview Qs</Link>
          </div>
          <div className="spacer" />
          <ThemeToggle />
          <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link to="/lld" className="btn btn-primary btn-sm">Start free</Link>
        </div>
      </nav>

      <div className="lz-wrap">
        {/* Hero — copy + a hand-drawn system-design sketch */}
        <header className="lp-hero">
          <div className="lp-hero-copy">
            <span className="chip accent"><Sparkles size={12} /> Free · no sign-in required</span>
            <h1>Learn system design<br />by <span className="hl">designing systems<Squiggle /></span>.</h1>
            <p>HLD, LLD and AI/ML system design — explained clearly, with verified code in five languages and the top MNC interview questions worked through in full.</p>
            <div className="acts">
              <Link to="/lld" className="btn btn-primary btn-lg"><Boxes size={16} /> Start learning</Link>
              <Link to="/interview" className="btn btn-outline btn-lg"><FileQuestion size={16} /> Interview questions</Link>
            </div>
            <div className="hero-note"><span className="hand">no account, no paywall — just open it</span><DoodleArrow /></div>
            <div className="hchips">
              <span className="chip">{lldReady()} LLD patterns · 5 languages each</span>
              <span className="chip">{readyQuestionCount()} interview questions solved</span>
            </div>
          </div>
          <div className="lp-hero-art"><HeroSketch /></div>
        </header>

        {/* Pillars — one click to everything */}
        <section className="lp-sec">
          <div className="lp-sec-head">
            <h2>Four ways in</h2>
            <p className="sub">Everything is open and one click away.</p>
          </div>
          <div className="curr-grid">
            {PILLARS.map(p => (
              <Link key={p.to} to={p.to} className="card hover curr-card">
                <span className="ico" style={{ background: `color-mix(in srgb, ${p.c} 15%, transparent)`, color: p.c }}><p.Icon size={19} /></span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <div className="foot"><span>Open</span><ArrowRight size={14} style={{ marginLeft: 'auto' }} /></div>
              </Link>
            ))}
          </div>
        </section>

        {/* A real lesson peek — concrete, not marketing */}
        <section className="lp-sec">
          <div className="lp-sec-head">
            <h2>Peek inside a lesson</h2>
            <p className="sub">Every LLD pattern ships real, runnable code — here's the Singleton, one of five languages.</p>
          </div>
          <div className="lp-peek">
            <div className="code-example">
              <div className="code-tabs">
                <span className="code-tab active" style={{ cursor: 'default' }}>Java</span>
                <span className="code-tab" style={{ opacity: 0.6 }}>Python</span>
                <span className="code-tab" style={{ opacity: 0.6 }}>Go</span>
                <span className="code-tab" style={{ opacity: 0.6 }}>TypeScript</span>
                <span className="code-tab" style={{ opacity: 0.6 }}>C++</span>
              </div>
              <pre className="code-body"><code>{`class Config {
    // Eager, thread-safe: the one instance, created at class load.
    private static final Config INSTANCE = new Config();
    private final Map<String, String> values = new HashMap<>();
    private Config() {}                      // no public constructor
    static Config getInstance() { return INSTANCE; }
    void set(String k, String v) { values.put(k, v); }
    String get(String k) { return values.get(k); }
}`}</code></pre>
              <div className="code-out">
                <div className="code-out-h">Output <span className="code-out-tag">verified · identical in all 5 languages</span></div>
                <pre>{`same instance: yes\napp.name = Lumintora`}</pre>
              </div>
            </div>
            <aside className="lp-peek-note">
              <p className="hand">real code — compiled & run, not hand-waved ✦</p>
              <Link to="/lld/creational/singleton" className="btn btn-outline btn-sm">See all 5 languages <ArrowRight size={14} /></Link>
            </aside>
          </div>
        </section>

        {/* Solved interview questions — direct links */}
        <section className="lp-sec">
          <div className="lp-sec-head row">
            <div>
              <h2>Top MNC questions, fully solved</h2>
              <p className="sub">Asked at Amazon, Google, Meta, Microsoft, Uber and more.</p>
            </div>
            <Link to="/interview" className="btn btn-outline btn-sm">All questions <ArrowRight size={14} /></Link>
          </div>
          <div className="topic-list">
            {questions.map(q => (
              <Link key={q.slug} to={`/interview/${q.kind}/${q.slug}`} className="topic-row">
                <span className="idx">{q.kind.toUpperCase()}</span>
                <span className="body">
                  <b>{q.title}</b>
                  <span className="q-companies"><Building2 size={11} /> {q.companies.join(' · ')}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span className={`chip ${DIFF_CLASS[q.difficulty] || ''}`}>{q.difficulty}</span>
                  <span className="chip"><Clock size={12} /> {q.minutes}m</span>
                  <ArrowRight size={15} color="var(--text-3)" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Why it sticks */}
        <section className="lp-sec">
          <div className="lp-sec-head">
            <h2>Learn it properly</h2>
            <p className="sub">The difference between recognising an answer and being able to build the system.</p>
          </div>
          <div className="lz-compare">
            <div className="lz-comp">
              <h4><X size={16} color="var(--rose)" /> Memorising answers</h4>
              <ul>
                <li><X size={15} color="var(--rose)" /> Recall canned patterns for the interview</li>
                <li><X size={15} color="var(--rose)" /> No real code, no real architecture</li>
                <li><X size={15} color="var(--rose)" /> Skills evaporate the week after</li>
              </ul>
            </div>
            <div className="lz-comp good">
              <h4><Sparkles size={16} color="var(--accent-ink)" /> Lumintora</h4>
              <ul>
                <li><Check size={15} color="var(--green)" /> Clear explanations, from first principles</li>
                <li><Check size={15} color="var(--green)" /> Verified code in five languages</li>
                <li><Check size={15} color="var(--green)" /> Full solutions you can actually reason about</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-sec" id="faq">
          <div className="lp-sec-head"><h2>Questions, answered</h2></div>
          <div className="lz-faq">
            {FAQ.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>{f.q} <Plus size={18} className="ic" /></summary>
                <div className="ans">{f.a}</div>
              </details>
            ))}
          </div>
        </section>

        <section className="lz-cta">
          <h2>Start learning in one click.</h2>
          <p>No sign-up, no paywall — open any topic or solved question and start reading.</p>
          <div className="acts">
            <Link to="/lld" className="btn btn-primary btn-lg"><Code2 size={16} /> Open LLD Workshop</Link>
            <Link to="/interview" className="btn btn-outline btn-lg">Browse interview questions</Link>
          </div>
        </section>
      </div>

      <footer className="lz-foot2">
        <div className="lz-wrap">
          <div className="cols">
            <div className="about">
              <Logo size={24} dark="var(--text-2)" surface="var(--bg)" />
              <p>Learn to design systems, not memorize answers. HLD, LLD and AI/ML system design — free and open.</p>
            </div>
            <div><h5>Learn</h5><Link to="/hld">HLD Studio</Link><Link to="/lld">LLD Workshop</Link><Link to="/ai-systems">AI/ML Systems</Link><Link to="/interview">Interview Questions</Link></div>
            <div><h5>Practice</h5><Link to="/lld/workshop">Class designer</Link><Link to="/hld/canvas">Architecture canvas</Link></div>
            <div><h5>Account</h5><Link to="/login">Sign in</Link><Link to="/register">Create account</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div>
          </div>
          <div className="bar"><span>© {new Date().getFullYear()} Lumintora</span><span>Engineering systems, not answers.</span></div>
        </div>
      </footer>
    </div>
  )
}
