import { Link } from 'react-router-dom'
import {
  Network, Boxes, BrainCircuit, FileQuestion, ArrowRight, Check, X, Sparkles,
  Building2, Plus, Clock, Code2, Gauge, Newspaper, Trophy, PenLine, MapPin, Award,
} from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import Seo from '../components/Seo'
import { Squiggle } from '../components/landing/Sketches'
import { HeroSystemDiagram, FiveLangsDiagram, SolutionFlowDiagram, GradedCanvasDiagram } from '../components/landing/Illustrations'
import { readyCount as lldReady } from '../lib/lld'
import { QUESTIONS, readyQuestionCount } from '../lib/interview'
import '../styles/app.css'

const PILLARS = [
  { to: '/hld', Icon: Network, c: 'var(--accent)', title: 'HLD Studio',
    desc: 'High-level system design — capacity estimation, scalable architecture, and a live canvas graded by a deterministic model.' },
  { to: '/lld', Icon: Boxes, c: 'var(--cyan)', title: 'LLD Workshop',
    desc: 'SOLID principles and design patterns, each with a working, verified example in five languages.' },
  { to: '/ai-systems', Icon: BrainCircuit, c: 'var(--green)', title: 'AI/ML Systems',
    desc: 'Production ML architecture — RAG, model serving, agents and training: real stacks, decisions and failure modes.' },
  { to: '/interview', Icon: FileQuestion, c: 'var(--amber)', title: 'Interview Questions',
    desc: 'Top MNC LLD & HLD questions, each worked through in full — requirements to follow-ups.' },
]

const DIFF_CLASS = { Easy: 'green', Medium: 'amber', Hard: 'rose' }

const FAQ = [
  { q: 'Do I need to sign in?', a: 'No. Every learning surface — HLD, LLD, AI/ML systems and all the solved interview questions, plus the interactive tools — is free to read and use without an account.' },
  { q: 'How is this different from LeetCode / interview-prep sites?', a: 'Those train you to recall patterns. Lumintora teaches you to design and reason about real systems, with worked solutions, verified multi-language code, and deterministic grading on the interactive tools.' },
  { q: 'Is the code real?', a: 'Yes. Every LLD example is compiled and run in five languages (Java, Python, Go, TypeScript, C++) and must produce identical output — the output you see is verified, not hand-written.' },
  { q: 'Which topics are covered?', a: 'High-level system design (HLD), low-level / object-oriented design (LLD), production AI/ML systems, and the LLD + HLD design questions asked at Amazon, Google, Meta, Microsoft, Uber and more.' },
]

function Figure({ children, caption }) {
  return (
    <figure className="il-figure">
      <div className="il-figure-body">{children}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

export default function Landing() {
  const questions = [...QUESTIONS.hld, ...QUESTIONS.lld].filter(q => q.status === 'ready').slice(0, 8)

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
            <Link to="/hld">HLD</Link><Link to="/lld">LLD</Link><Link to="/ai-systems">AI/ML</Link><Link to="/interview">Interview</Link><Link to="/blog">Blog</Link><Link to="/hackathons">Hackathons</Link>
          </div>
          <div className="spacer" />
          <ThemeToggle />
          <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link to="/lld" className="btn btn-primary btn-sm">Start free</Link>
        </div>
      </nav>

      <div className="lz-wrap">
        {/* Hero — centered, confident, with a real product shot */}
        <header className="lp2-hero">
          <span className="chip accent"><Sparkles size={12} /> Free · no sign-in required</span>
          <h1>Learn system design by <span className="hl">designing systems<Squiggle /></span>.</h1>
          <p>HLD, LLD and AI/ML system design — explained clearly, with verified code in five languages and the top MNC interview questions worked through in full.</p>
          <div className="acts">
            <Link to="/lld" className="btn btn-primary btn-lg"><Boxes size={16} /> Start learning</Link>
            <Link to="/interview" className="btn btn-outline btn-lg"><FileQuestion size={16} /> Interview questions</Link>
          </div>
          <div className="lp2-figure"><Figure caption="One design, graded against throughput, latency and failure.">
            <HeroSystemDiagram />
          </Figure></div>
        </header>

        {/* Stats strip */}
        <section className="lp2-stats">
          <div className="stat"><b>5</b><span>languages — every pattern compiled &amp; verified</span></div>
          <div className="stat"><b>{readyQuestionCount()}</b><span>top-MNC questions, fully solved</span></div>
          <div className="stat"><b>100%</b><span>free — no account, no paywall</span></div>
        </section>

        {/* Feature: verified code in five languages */}
        <section className="feature-row">
          <div className="feature-copy">
            <span className="eyebrow">LLD Workshop</span>
            <h2>Verified code, in five languages</h2>
            <p>Every SOLID principle and design pattern ships a complete example in Java, Python, Go, TypeScript and C++ — each one compiled and run, and required to print byte-for-byte identical output. The code you learn from is proven, not hand-waved.</p>
            <ul className="feature-list">
              <li><Check size={16} color="var(--green)" /> SOLID + the Gang-of-Four patterns</li>
              <li><Check size={16} color="var(--green)" /> One design, five idiomatic implementations</li>
              <li><Check size={16} color="var(--green)" /> Automated cross-language verification</li>
            </ul>
            <Link to="/lld" className="btn btn-outline">Open LLD Workshop <ArrowRight size={15} /></Link>
          </div>
          <Figure caption="Five implementations, one verified output."><FiveLangsDiagram /></Figure>
        </section>

        {/* Feature: interview solutions */}
        <section className="feature-row rev">
          <Figure caption="Every question, worked the way an interviewer wants."><SolutionFlowDiagram /></Figure>
          <div className="feature-copy">
            <span className="eyebrow">Interview questions</span>
            <h2>Worked solutions, not flashcards</h2>
            <p>Every top-MNC LLD &amp; HLD question is solved end to end — clarify the requirements, estimate the scale, design the APIs and data model, lay out the architecture, then handle the follow-ups the interviewer actually asks.</p>
            <ul className="feature-list">
              <li><Check size={16} color="var(--green)" /> Amazon · Google · Meta · Microsoft · Uber questions</li>
              <li><Check size={16} color="var(--green)" /> Back-of-the-envelope math and data models</li>
              <li><Check size={16} color="var(--green)" /> Trade-offs and deep-dives spelled out</li>
            </ul>
            <Link to="/interview" className="btn btn-outline">Browse all questions <ArrowRight size={15} /></Link>
          </div>
        </section>

        {/* Feature: graded canvas */}
        <section className="feature-row">
          <div className="feature-copy">
            <span className="eyebrow">HLD Studio</span>
            <h2>Prove the design, don’t just read it</h2>
            <p>HLD isn’t theory here. Work a structured curriculum, then lay out a real architecture on a live canvas and have it graded deterministically against throughput, latency and failure — with documented assumptions, never a black box.</p>
            <ul className="feature-list">
              <li><Check size={16} color="var(--green)" /> Interactive architecture canvas</li>
              <li><Check size={16} color="var(--green)" /> Deterministic grading &amp; capacity math</li>
              <li><Check size={16} color="var(--green)" /> Foundations → distributed systems → reliability</li>
            </ul>
            <Link to="/hld" className="btn btn-outline">Open HLD Studio <ArrowRight size={15} /></Link>
          </div>
          <Figure caption="Lay it out, get a deterministic grade."><GradedCanvasDiagram /></Figure>
        </section>

        {/* Pillars */}
        <section className="lp-sec">
          <div className="lp-sec-head"><h2>Four ways in</h2><p className="sub">Everything is open and one click away.</p></div>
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

        {/* Community: blog + hackathons */}
        <section className="lp-sec">
          <div className="lp-sec-head"><h2>Built with the community</h2><p className="sub">Learn in public — read and publish engineering write-ups, and find hackathons to build in.</p></div>
          <div className="community-grid">
            <Link to="/blog" className="card hover community-card">
              <span className="ico" style={{ background: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: 'var(--accent-ink)' }}><Newspaper size={20} /></span>
              <h3>Community blog</h3>
              <p>Every profile can write and publish — system design, LLD, AI/ML, interview experiences. Completely free, read by engineers.</p>
              <span className="community-link">Read &amp; write posts <ArrowRight size={14} /></span>
            </Link>
            <Link to="/hackathons" className="card hover community-card">
              <span className="ico" style={{ background: 'color-mix(in srgb, var(--amber) 16%, transparent)', color: 'var(--amber)' }}><Trophy size={20} /></span>
              <h3>Hackathons</h3>
              <p>Discover and host hackathons — <strong>free for colleges</strong>, and open to corporates. Post yours, reach engineers, manage it in one place.</p>
              <span className="community-link">Explore &amp; host <ArrowRight size={14} /></span>
            </Link>
          </div>

          {/* Blog competition banner */}
          <div className="compete">
            <div className="compete-copy">
              <span className="chip accent"><Award size={13} /> Blog Competition · live</span>
              <h3>Write. Publish. Get read.</h3>
              <p>Enter the Lumintora Blog Competition — publish your best engineering write-up and get it in front of the community. Free to enter, open to everyone, every month.</p>
              <div className="acts">
                <Link to="/blog" className="btn btn-primary"><PenLine size={15} /> Start writing</Link>
                <Link to="/blog" className="btn btn-outline">See entries</Link>
              </div>
            </div>
            <div className="compete-badge"><Award size={46} /><b>Monthly</b><span>free to enter</span></div>
          </div>
        </section>

        {/* Solved questions */}
        <section className="lp-sec">
          <div className="lp-sec-head row">
            <div><h2>Top MNC questions, fully solved</h2><p className="sub">Asked at Amazon, Google, Meta, Microsoft, Uber and more.</p></div>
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
              <p className="foot-loc"><MapPin size={13} /> Bengaluru, India</p>
            </div>
            <div><h5>Learn</h5><Link to="/hld">HLD Studio</Link><Link to="/lld">LLD Workshop</Link><Link to="/ai-systems">AI/ML Systems</Link><Link to="/interview">Interview Questions</Link></div>
            <div><h5>Community</h5><Link to="/blog">Blog</Link><Link to="/hackathons">Hackathons</Link><Link to="/lld/workshop">Class designer</Link><Link to="/hld/canvas">Architecture canvas</Link></div>
            <div><h5>Account</h5><Link to="/login">Sign in</Link><Link to="/register">Create account</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div>
          </div>
          <div className="bar"><span>© {new Date().getFullYear()} Lumintora</span><span>Engineering systems, not answers.</span></div>
        </div>
      </footer>
    </div>
  )
}
