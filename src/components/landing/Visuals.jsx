import {
  User, Cloud, Server, Zap, Database, Check, Hexagon, Box,
  FileText, Binary, Search, Sparkles, Clock,
} from 'lucide-react'

/* Product-accurate section visuals — each mirrors a real Lumintora surface,
   framed like a window. Original SVG/DOM, theme-aware, no stock imagery. */

function Frame({ caption, accent = 'var(--accent)', children, height = 300 }) {
  return (
    <div className="lp-visual" style={{ '--vc': accent }}>
      <div className="lp-visual-bar">
        <span className="d" /><span className="d" /><span className="d" />
        <span className="cap">{caption}</span>
      </div>
      <div className="lp-visual-body" style={{ height }}>{children}</div>
    </div>
  )
}

export function CanvasViz() {
  const nodes = [
    { x: 13, y: 46, icon: User, label: 'Client', c: '#8b6bff' },
    { x: 40, y: 20, icon: Cloud, label: 'CDN', c: '#4ac2e0' },
    { x: 40, y: 72, icon: Server, label: 'API', c: '#7140ff' },
    { x: 72, y: 30, icon: Zap, label: 'Cache', c: '#e3b341' },
    { x: 72, y: 66, icon: Database, label: 'Postgres', c: '#5fd0a0' },
  ]
  const edges = [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4]]
  return (
    <div className="lp-visual" style={{ '--vc': 'var(--accent)' }}>
      <div className="lp-visual-bar"><span className="d" /><span className="d" /><span className="d" /><span className="cap">url-shortener · deterministic grade</span></div>
      <div className="lp-canvas-field" style={{ position: 'relative', height: 250 }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {edges.map(([a, b], i) => <line key={`e${i}`} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="var(--text-3)" strokeWidth="0.35" />)}
          {edges.map(([a, b], i) => <line key={`f${i}`} className="lp-flow" x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} style={{ animationDelay: `${i * 0.18}s` }} />)}
        </svg>
        {nodes.map((n, i) => (
          <div key={i} className="lp-vnode" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <span className="ic" style={{ background: `color-mix(in srgb, ${n.c} 22%, var(--code-bg))`, color: n.c }}><n.icon size={12} /></span>{n.label}
          </div>
        ))}
      </div>
      <div className="lp-status"><span className="s-lab">Graded</span><span className="chip green"><Check size={11} /> 90k RPS</span><span className="chip green">38 ms p99</span><span className="chip green">99.95%</span></div>
    </div>
  )
}

export function ClassViz() {
  return (
    <Frame caption="rate-limiter · SOLID critique" accent="var(--cyan)">
      <div className="lp-pad2">
        <div className="lp-classrow">
          <div className="lp-class"><div className="h"><Hexagon size={12} color="var(--cyan)" /> RateLimiter</div><div className="m">allow(id): Decision</div></div>
          <svg width="34" height="20"><line x1="0" y1="10" x2="30" y2="10" stroke="var(--text-3)" strokeWidth="1" strokeDasharray="3 2" /><path d="M30 10 l-6 -4 v8 z" fill="var(--text-3)" /></svg>
          <div className="lp-class"><div className="h"><Box size={12} color="var(--accent)" /> TokenBucket</div><div className="m">capacity: int</div><div className="m">allow(id): Decision</div></div>
        </div>
        <div className="lp-scorebar"><span>Design score</span><b style={{ color: 'var(--green)' }}>86/100</b></div>
        <div className="meter"><i style={{ width: '86%' }} /></div>
        <div className="lp-mini-find"><Check size={12} color="var(--green)" /> Strategy behind one interface — callers stay decoupled.</div>
      </div>
    </Frame>
  )
}

export function PipelineViz() {
  const steps = [
    { icon: FileText, label: 'Ingest & chunk' }, { icon: Binary, label: 'Embed' },
    { icon: Database, label: 'Vector index' }, { icon: Search, label: 'Retrieve + rerank' },
    { icon: Sparkles, label: 'LLM + cite' },
  ]
  return (
    <Frame caption="rag retrieval · reference stack" accent="var(--green)">
      <div className="lp-pad2 lp-pipe">
        {steps.map((s, i) => (
          <div key={i} className="lp-pipe-node">
            <span className="ic" style={{ background: 'color-mix(in srgb, var(--green) 18%, transparent)', color: 'var(--green)' }}><s.icon size={13} /></span>
            {s.label}
          </div>
        ))}
      </div>
    </Frame>
  )
}

export function IncidentViz() {
  const bars = [{ k: 'p99', v: 0.9, c: 'var(--green)' }, { k: 'errors', v: 0.95, c: 'var(--green)' }, { k: 'throughput', v: 0.82, c: 'var(--green)' }]
  return (
    <Frame caption="db bottleneck · incident resolved" accent="var(--rose)">
      <div className="lp-pad2">
        <div className="lp-bars">
          {bars.map(b => (
            <div key={b.k} className="lp-bar"><span className="k">{b.k}<b style={{ color: 'var(--green)' }}>OK</b></span><div className="t"><i style={{ width: `${b.v * 100}%`, background: b.c }} /></div></div>
          ))}
        </div>
        <div className="lp-checks">
          {['Read cache', 'Read replica', 'Bounded pool'].map(m => <span key={m} className="chip green"><Check size={11} /> {m}</span>)}
        </div>
        <div className="lp-term">$ incident --scenario db{'\n'}<span style={{ color: 'var(--green)' }}>✓ all SLOs met</span></div>
      </div>
    </Frame>
  )
}

export function ArenaViz() {
  return (
    <Frame caption="design arena · interview pace" accent="var(--amber)">
      <div className="lp-pad2">
        <div className="lp-arena-top"><span className="chip">Q2 / 4</span><span className="chip amber"><Clock size={11} /> 0:27</span></div>
        <div className="lp-arena-q">Reads outnumber writes 100:1 and p99 must drop. First move?</div>
        <div className="lp-arena-opt correct"><span className="mk"><Check size={11} /></span> Add a read-through cache for hot keys</div>
        <div className="lp-arena-opt"><span className="mk">B</span> Vertically scale the database</div>
        <div className="lp-arena-opt"><span className="mk">C</span> Switch to NoSQL</div>
      </div>
    </Frame>
  )
}
