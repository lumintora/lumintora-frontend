import { useState, useRef, useEffect } from 'react'
import { api } from '../../lib/api'
import AppShell from '../../components/AppShell'
import {
  Network, User, Cloud, Share2, Server, Zap, Database, Layers, HardDrive,
  Play, CheckCircle2, AlertTriangle, Gauge, Plus, X, Trash2, Info, Link2, RotateCcw,
  Copy, Save, History, SlidersHorizontal, FileText,
} from 'lucide-react'

const PALETTE = [
  { type: 'client', label: 'Client',        icon: User,      c: '#8b6bff' },
  { type: 'cdn',    label: 'CDN',           icon: Cloud,     c: '#4ac2e0' },
  { type: 'lb',     label: 'Load Balancer', icon: Share2,    c: '#3ecf8e' },
  { type: 'api',    label: 'API Server',    icon: Server,    c: '#7140ff' },
  { type: 'cache',  label: 'Redis Cache',   icon: Zap,       c: '#e3b341' },
  { type: 'db',     label: 'Postgres',      icon: Database,  c: '#5fd0a0' },
  { type: 'queue',  label: 'Queue',         icon: Layers,    c: '#b58bff' },
  { type: 'store',  label: 'Object Store',  icon: HardDrive, c: '#ff8a8a' },
]
const meta = (type) => PALETTE.find(p => p.type === type)
const CHALLENGE_ID = 'url-shortener'
const VKEY = `lumintora_hld_versions_${CHALLENGE_ID}`

const INITIAL_NODES = [
  { id: 'n1', type: 'client', x: 12, y: 46 },
  { id: 'n2', type: 'cdn',    x: 34, y: 16 },
  { id: 'n3', type: 'lb',     x: 34, y: 74 },
  { id: 'n4', type: 'api',    x: 58, y: 46 },
  { id: 'n5', type: 'cache',  x: 82, y: 18 },
  { id: 'n6', type: 'db',     x: 82, y: 50 },
  { id: 'n7', type: 'queue',  x: 82, y: 80 },
]
const INITIAL_EDGES = [['n1','n2'],['n1','n3'],['n2','n4'],['n3','n4'],['n4','n5'],['n4','n6'],['n4','n7']]

const FALLBACK = {
  title: 'Design a URL shortener', target: '50,000 requests / second',
  reqs: ['Redirects in under 50ms p99', 'Reads vastly outnumber writes', '≥ 99.9% availability', 'Survive a single-node failure'],
}
const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `${n}`)

function analyze(nodes, edges) {
  const byId = Object.fromEntries(nodes.map(n => [n.id, n.type]))
  const count = (t) => nodes.filter(n => n.type === t).length
  const has = (t) => count(t) > 0
  const linked = (a, b) => edges.some(([x, y]) => (byId[x] === a && byId[y] === b) || (byId[x] === b && byId[y] === a))
  const degree = (id) => edges.filter(([a, b]) => a === id || b === id).length
  const apiN = count('api'), dbN = count('db')
  const hasLB = has('lb'), hasCache = has('cache'), hasQueue = has('queue'), hasClient = has('client'), hasStore = has('store')
  const cacheWired = hasCache && linked('cache', 'api')
  const dbWired = dbN > 0 && linked('db', 'api')
  const clientReaches = hasClient && (linked('client', 'api') || linked('client', 'lb') || linked('client', 'cdn'))
  let rps = apiN > 0 ? (hasLB ? 20000 : 12000) * (hasLB ? apiN : 1) : 0
  if (cacheWired) rps = Math.round(rps * 1.8)
  if (dbWired && !cacheWired) rps = Math.min(rps, dbN >= 2 ? 60000 : 20000)
  const p99 = cacheWired ? 38 : dbWired ? 120 : apiN ? 90 : 0
  let avail = 99.0
  if (hasLB && apiN >= 2) avail += 0.8
  if (dbN >= 2) avail += 0.15
  avail = Math.min(avail, 99.99)
  const findings = []
  const add = (level, text) => findings.push({ level, text })
  if (apiN === 0) add('bad', 'No compute tier — add an API server to handle requests.')
  if (!hasClient) add('warn', 'No client / entry point on the diagram.')
  if (hasClient && apiN > 0 && !clientReaches) add('warn', 'Client isn’t wired to your API — connect it directly or via a load balancer / CDN.')
  if (apiN >= 1 && !hasLB) add('warn', 'Single API tier — add a load balancer to scale out and remove the single point of failure.')
  if (dbN === 0 && !hasStore) add('bad', 'No datastore — writes have nowhere to persist. Add a database.')
  if (dbN > 0 && !dbWired) add('warn', 'Your API isn’t connected to the database.')
  if (!hasCache) add('warn', 'No cache — reads hit the database directly. Put Redis in front to cut p99 latency.')
  if (dbN === 1) add('warn', 'Single database is a SPOF — add a read replica for failover and read scaling.')
  if (!hasQueue) add('info', 'No async path — a queue would decouple write spikes (optional for this brief).')
  nodes.forEach(n => { if (degree(n.id) === 0) add('warn', `${meta(n.type)?.label} isn’t connected to anything.`) })
  const pass = rps >= 50000 && avail >= 99.9 && dbWired && cacheWired && clientReaches
  return { rps, p99, avail, pass, findings }
}

const levelIcon = { ok: CheckCircle2, bad: AlertTriangle, warn: AlertTriangle, info: Info }
const loadVersions = () => { try { return JSON.parse(localStorage.getItem(VKEY) || '[]') } catch { return [] } }

export default function ArchitectureCanvas() {
  const [nodes, setNodes] = useState(INITIAL_NODES)
  const [edges, setEdges] = useState(INITIAL_EDGES)
  const [selected, setSelected] = useState('n4')
  const [brief, setBrief] = useState(FALLBACK)
  const [review, setReview] = useState(null)
  const [evaluating, setEvaluating] = useState(false)
  const [note, setNote] = useState('')
  const [versions, setVersions] = useState(loadVersions)
  const canvasRef = useRef(null)
  const [dragId, setDragId] = useState(null)
  const [linkFrom, setLinkFrom] = useState(null)
  const [linkPt, setLinkPt] = useState(null)

  const at = (id) => nodes.find(n => n.id === id)
  const sel = at(selected)
  const selMeta = sel && meta(sel.type)
  const labelOf = (n) => n.label || meta(n.type)?.label
  const dirty = () => { setReview(null); setNote('') }

  useEffect(() => {
    let alive = true
    api.systemDesignChallenge()
      .then(c => { if (alive && c?.title) setBrief({ title: c.title, target: c.target, reqs: c.reqs || [] }) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  const runEvaluation = async () => {
    setEvaluating(true); setNote('')
    try {
      const res = await api.systemDesignEvaluate({ nodes: nodes.map(n => ({ id: n.id, type: n.type })), edges })
      setReview(res)
    } catch {
      setReview(analyze(nodes, edges))
      setNote('Grader unreachable — showing the identical local deterministic estimate.')
    } finally { setEvaluating(false) }
  }

  const pctFromEvent = (e) => {
    const r = canvasRef.current?.getBoundingClientRect()
    if (!r || !r.width) return null
    return { x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)),
             y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) }
  }
  const addNode = (type, at_) => {
    const id = `n${Date.now()}`
    const x = at_?.x ?? 46 + (nodes.length % 3) * 7
    const y = at_?.y ?? 44 + (nodes.length % 3) * 9
    setNodes(ns => [...ns, { id, type, x, y }])
    setSelected(id); dirty()
  }
  const duplicateNode = (id) => {
    const n = at(id); if (!n) return
    addNode(n.type, { x: Math.min(93, n.x + 6), y: Math.min(91, n.y + 7) })
  }
  const renameNode = (id, label) => { setNodes(ns => ns.map(n => n.id === id ? { ...n, label } : n)) }
  const deleteNode = (id) => { setNodes(ns => ns.filter(n => n.id !== id)); setEdges(es => es.filter(([a, b]) => a !== id && b !== id)); setSelected(null); dirty() }
  const removeEdge = (i) => { setEdges(es => es.filter((_, k) => k !== i)); dirty() }
  const reset = () => { setNodes(INITIAL_NODES); setEdges(INITIAL_EDGES); setSelected('n4'); dirty() }
  const clearAll = () => { setNodes([]); setEdges([]); setSelected(null); dirty() }

  const saveVersion = () => {
    const v = { id: Date.now(), ts: new Date().toLocaleString(), n: nodes.length, e: edges.length, nodes, edges }
    const next = [v, ...versions].slice(0, 8)
    setVersions(next); try { localStorage.setItem(VKEY, JSON.stringify(next)) } catch {}
  }
  const restoreVersion = (v) => { setNodes(v.nodes); setEdges(v.edges); setSelected(null); dirty() }

  const startDrag = (e, id) => { e.preventDefault(); e.stopPropagation(); setSelected(id); setDragId(id) }
  useEffect(() => {
    if (!dragId) return
    const onMove = (e) => { const p = pctFromEvent(e); if (!p) return; setNodes(ns => ns.map(n => n.id === dragId ? { ...n, x: Math.max(5, Math.min(95, p.x)), y: Math.max(7, Math.min(93, p.y)) } : n)) }
    const onUp = () => setDragId(null)
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp) }
  }, [dragId]) // eslint-disable-line

  const startLink = (e, id) => { e.preventDefault(); e.stopPropagation(); setSelected(id); setLinkFrom(id); setLinkPt(pctFromEvent(e)) }
  useEffect(() => {
    if (!linkFrom) return
    const onMove = (e) => { const p = pctFromEvent(e); if (p) setLinkPt(p) }
    const onUp = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const toId = el?.closest('[data-node-id]')?.getAttribute('data-node-id')
      if (toId && toId !== linkFrom) {
        setEdges(es => es.some(([a, b]) => (a === linkFrom && b === toId) || (a === toId && b === linkFrom)) ? es : [...es, [linkFrom, toId]])
        dirty()
      }
      setLinkFrom(null); setLinkPt(null)
    }
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp) }
  }, [linkFrom]) // eslint-disable-line

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        const tag = (e.target?.tagName || '').toUpperCase()
        if (tag === 'INPUT' || tag === 'TEXTAREA') return
        e.preventDefault(); deleteNode(selected)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected]) // eslint-disable-line

  const selConns = edges.map((e, i) => ({ e, i })).filter(({ e }) => e[0] === selected || e[1] === selected)

  return (
    <AppShell crumbs={[{ label: 'HLD Studio', to: '/hld' }, { label: 'Architecture Canvas' }]}>
      <div className="pagehead">
        <span className="eyebrow">HLD · Architecture Canvas</span>
        <h1>{brief.title}</h1>
        <p className="lede">Lay out the architecture, wire the components, then run the evaluation. The grade comes from a deterministic model — same inputs, same result.</p>
      </div>

      <div className="hld-lab">
        {/* Component library */}
        <aside className="hld-panel hld-palette">
          <div className="hld-panel-h">Component library</div>
          <div className="pal">
            {PALETTE.map(p => (
              <button key={p.type} className="pal-item" onClick={() => addNode(p.type)}>
                <span className="pal-ico" style={{ background: `color-mix(in srgb, ${p.c} 22%, var(--code-bg))`, color: p.c }}><p.icon size={15} /></span>
                <span className="pal-label">{p.label}</span>
                <Plus size={14} className="pal-plus" />
              </button>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm pal-ghost" onClick={reset}><RotateCcw size={13} /> Reset</button>
          <button className="btn btn-ghost btn-sm pal-ghost" style={{ marginBottom: 12 }} onClick={clearAll}><Trash2 size={13} /> Clear</button>
        </aside>

        {/* Canvas */}
        <div className="canvas-wrap">
          <div className="canvas-bar">
            <span className="t"><Network size={14} /> {brief.title}</span>
            <span style={{ display: 'flex', gap: 7 }}>
              <button className="btn btn-ghost btn-sm" onClick={saveVersion} title="Save a version snapshot"><Save size={13} /> Save version</button>
            </span>
          </div>
          <div className="canvas" ref={canvasRef}>
            <svg className="canvas-edges" viewBox="0 0 100 100" preserveAspectRatio="none">
              {edges.map(([a, b], i) => {
                const na = at(a), nb = at(b)
                if (!na || !nb) return null
                return (
                  <g key={i} className="edge-grp" onClick={() => removeEdge(i)}>
                    <line className="edge-hit" x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} />
                    <line className="edge" x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} />
                  </g>
                )
              })}
              {linkFrom && linkPt && at(linkFrom) && (
                <line className="edge-temp" x1={at(linkFrom).x} y1={at(linkFrom).y} x2={linkPt.x} y2={linkPt.y} />
              )}
            </svg>
            {nodes.map(n => {
              const m = meta(n.type)
              return (
                <div key={n.id} data-node-id={n.id}
                  className={`node ${selected === n.id ? 'sel' : ''} ${dragId === n.id ? 'dragging' : ''}`}
                  style={{ left: `${n.x}%`, top: `${n.y}%` }}
                  onPointerDown={(e) => startDrag(e, n.id)} onClick={() => setSelected(n.id)}>
                  <span className="node-ico" style={{ background: `color-mix(in srgb, ${m.c} 22%, var(--code-bg))`, color: m.c }}><m.icon size={14} /></span>
                  <span className="node-label">{labelOf(n)}</span>
                  <span className="node-handle" title="Drag to connect" onPointerDown={(e) => startLink(e, n.id)} />
                  {selected === n.id && (
                    <span className="node-del" title="Delete (or press Delete)" onPointerDown={(e) => { e.stopPropagation(); e.preventDefault() }} onClick={(e) => { e.stopPropagation(); deleteNode(n.id) }}><X size={10} /></span>
                  )}
                </div>
              )
            })}
            {nodes.length === 0 && <div className="canvas-empty">Add components from the library to start designing.</div>}
          </div>
          <div className="canvas-foot">
            <span className="hint"><Link2 size={12} /> Drag to move · drag the dot to connect · click a line or press Delete to remove</span>
            <button className="btn btn-primary btn-sm" onClick={runEvaluation} disabled={!nodes.length || evaluating}>
              <Play size={14} /> {evaluating ? 'Evaluating…' : 'Run evaluation'}
            </button>
          </div>
        </div>

        {/* Properties */}
        <aside className="hld-panel hld-inspector">
          <div className="hld-panel-h"><SlidersHorizontal size={12} style={{ verticalAlign: '-2px', marginRight: 6 }} />Properties</div>
          <div className="pad">
            {sel ? (
              <>
                <div className="prop-head">
                  <span className="node-ico" style={{ background: `color-mix(in srgb, ${selMeta.c} 22%, var(--code-bg))`, color: selMeta.c }}><selMeta.icon size={15} /></span>
                  <span className="chip">{selMeta.label}</span>
                </div>
                <label className="prop-label">Label</label>
                <input className="input" value={sel.label ?? ''} placeholder={selMeta.label}
                  onChange={(e) => renameNode(sel.id, e.target.value)} />
                <div className="prop-row">
                  <button className="btn btn-outline btn-sm" onClick={() => duplicateNode(sel.id)}><Copy size={13} /> Duplicate</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => deleteNode(sel.id)}><Trash2 size={13} /> Delete</button>
                </div>
                <div className="prop-label" style={{ marginTop: 14 }}>Connections ({selConns.length})</div>
                <div className="prop-conns">
                  {selConns.length === 0 && <span style={{ color: 'var(--text-3)', fontSize: 12.5 }}>Not connected yet.</span>}
                  {selConns.map(({ e, i }) => {
                    const otherId = e[0] === selected ? e[1] : e[0]
                    return (
                      <div key={i} className="prop-conn">
                        <span>→ {labelOf(at(otherId)) || 'node'}</span>
                        <button onClick={() => removeEdge(i)} title="Remove"><X size={12} /></button>
                      </div>
                    )
                  })}
                </div>
                {sel.type === 'api' && <div className="prop-tip">Tip: duplicate the API behind a load balancer to scale throughput and remove the SPOF.</div>}
                {sel.type === 'db' && <div className="prop-tip">Tip: a second Postgres acts as a read replica — it lifts availability and read capacity.</div>}
              </>
            ) : (
              <div className="verdict-idle"><SlidersHorizontal size={16} /><span>Select a node to edit its label and connections, or duplicate it to model replicas.</span></div>
            )}
          </div>

          <div className="hld-panel-h"><FileText size={12} style={{ verticalAlign: '-2px', marginRight: 6 }} />The brief</div>
          <div className="pad brief">
            <div className="bt">{brief.title}</div>
            <ul>{brief.reqs.map(r => <li key={r}><CheckCircle2 size={13} color="var(--green)" /> {r}</li>)}</ul>
          </div>

          <div className="hld-panel-h"><History size={12} style={{ verticalAlign: '-2px', marginRight: 6 }} />Versions</div>
          <div className="pad">
            {versions.length === 0 && <span style={{ color: 'var(--text-3)', fontSize: 12.5 }}>Save a version to snapshot this design.</span>}
            <div className="versions">
              {versions.map(v => (
                <button key={v.id} className="version" onClick={() => restoreVersion(v)}>
                  <span><b>{v.n} nodes · {v.e} links</b><small>{v.ts}</small></span>
                  <RotateCcw size={13} />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Validation & simulation — full width */}
      <div className="hld-val card">
        <div className="val-head">
          <span className="eyebrow">Validation &amp; simulation</span>
          <button className="btn btn-primary btn-sm" onClick={runEvaluation} disabled={!nodes.length || evaluating}>
            <Play size={14} /> {evaluating ? 'Evaluating…' : 'Run evaluation'}
          </button>
        </div>
        {!review ? (
          <div className="verdict-idle" style={{ marginTop: 14 }}>
            <Gauge size={16} />
            <span>Run the evaluation to grade your architecture against {brief.target}, p99 latency and single-node failure. Results are deterministic.</span>
          </div>
        ) : (
          <div className="val-grid">
            <div className="val-metrics">
              <div className="metric"><span>Throughput</span><strong style={{ color: review.rps >= 50000 ? 'var(--green)' : review.rps > 0 ? 'var(--amber)' : 'var(--rose)' }}>{fmt(review.rps)} RPS</strong></div>
              <div className="metric"><span>p99 latency</span><strong style={{ color: review.p99 && review.p99 <= 50 ? 'var(--green)' : review.p99 ? 'var(--amber)' : 'var(--rose)' }}>{review.p99 ? `${review.p99} ms` : '—'}</strong></div>
              <div className="metric"><span>Availability</span><strong style={{ color: review.avail >= 99.9 ? 'var(--green)' : 'var(--amber)' }}>{review.avail.toFixed(2)}%</strong></div>
              <div className={`note ${review.pass ? 'ok' : ''}`} style={{ marginTop: 12 }}>
                {review.pass
                  ? <><CheckCircle2 size={14} /> Clears the {brief.target} bar with cached reads and a replicated datastore.</>
                  : <><AlertTriangle size={14} /> {review.findings.length} issue{review.findings.length === 1 ? '' : 's'} to fix.</>}
              </div>
              {note && <div className="model-note">{note}</div>}
            </div>
            <div className="val-findings">
              {review.findings.length === 0 && <div className="finding"><CheckCircle2 size={13} color="var(--green)" /><span>No blocking issues found.</span></div>}
              {review.findings.map((f, i) => {
                const I = levelIcon[f.level] || Info
                return <div key={i} className={`finding ${f.level}`}><I size={13} /><span>{f.text}</span></div>
              })}
              <div className="model-note">Model: LB scales the API tier; a wired cache multiplies read throughput ×1.8 and cuts p99 to 38ms; an unreplicated DB caps writes and is a SPOF. Deterministic — identical inputs always score identically.</div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
