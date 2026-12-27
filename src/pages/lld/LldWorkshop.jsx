import { useState } from 'react'
import AppShell from '../../components/AppShell'
import {
  Boxes, Plus, X, Trash2, Play, CheckCircle2, AlertTriangle, Info,
  Box, Puzzle, Hexagon, Layers, GitFork,
} from 'lucide-react'

/* LLD Workshop — a real class-design workspace. Model classes, their members
   and relationships, then get a deterministic SOLID / object-modelling critique.
   No backend: the critique is reproducible from the model alone. */

const PROBLEM = {
  title: 'Design a Rate Limiter',
  brief: 'Model a reusable rate limiter that services can call to decide whether a request is allowed. Support multiple strategies (token bucket, sliding window) and per-client configuration.',
  reqs: [
    'Swap strategies without touching callers (token bucket, sliding window, …)',
    'Per-client limits and independent state',
    'Thread-safe check-and-decrement',
    'Return the decision plus retry-after metadata',
  ],
}

const STEREOTYPES = [
  { k: 'interface', label: 'Interface', icon: Hexagon, c: 'var(--cyan)' },
  { k: 'class',     label: 'Class',     icon: Box,     c: 'var(--accent)' },
  { k: 'service',   label: 'Service',   icon: Puzzle,  c: 'var(--green)' },
  { k: 'enum',      label: 'Enum',      icon: Layers,  c: 'var(--amber)' },
]
const stereo = (k) => STEREOTYPES.find(s => s.k === k) || STEREOTYPES[1]

const STARTER = [
  { id: 'c1', name: 'RateLimiter', stereotype: 'interface', fields: [], methods: ['allow(clientId): Decision'], extends: '' },
  { id: 'c2', name: 'TokenBucketLimiter', stereotype: 'class', fields: ['capacity: int', 'refillRate: double'], methods: ['allow(clientId): Decision'], extends: 'c1' },
  { id: 'c3', name: 'Decision', stereotype: 'class', fields: ['allowed: bool', 'retryAfterMs: long'], methods: [], extends: '' },
]

function critique(classes) {
  const out = []
  const add = (level, text) => out.push({ level, text })
  const names = classes.map(c => c.name.trim()).filter(Boolean)
  const dup = names.find((n, i) => names.indexOf(n) !== i)
  if (classes.length === 0) { add('info', 'Add classes to begin modelling the design.'); return { findings: out, score: 0 } }
  if (dup) add('bad', `Two classes share the name “${dup}”. Names must be unique.`)

  const ifaces = classes.filter(c => c.stereotype === 'interface')
  const impls = classes.filter(c => c.extends)
  const referenced = new Set(classes.flatMap(c => (c.extends ? [c.extends] : [])))

  classes.forEach(c => {
    if (c.stereotype === 'interface' && c.fields.length > 0)
      add('warn', `${c.name || 'An interface'} declares fields — interfaces define behaviour, not state.`)
    if ((c.stereotype === 'class' || c.stereotype === 'service') && c.methods.length > 7)
      add('warn', `${c.name} has ${c.methods.length} methods — likely doing too much (Single Responsibility).`)
    if (c.stereotype === 'service' && c.methods.length === 0)
      add('warn', `${c.name} is a service with no behaviour — anemic. Move logic into it or make it data.`)
    if (classes.length > 1 && !c.extends && !referenced.has(c.id) && c.stereotype !== 'interface')
      add('info', `${c.name || 'A class'} isn’t related to any other class — is it part of this design?`)
  })

  if (classes.length >= 3 && ifaces.length === 0)
    add('warn', 'No interface / abstraction. Depend on an abstraction so strategies can be swapped (Dependency Inversion).')
  if (ifaces.length > 0 && impls.length === 0)
    add('warn', 'You defined an interface but nothing implements it — wire an implementation via “extends”.')
  if (ifaces.length >= 1 && impls.length >= 2)
    add('ok', 'Strategy shape detected: multiple implementations behind one interface — callers stay decoupled. ✅')

  // Deterministic score (0–100)
  let score = 40
  if (ifaces.length >= 1) score += 20
  if (impls.length >= 2) score += 20
  if (!classes.some(c => c.methods.length > 7)) score += 10
  if (!dup && names.length === classes.length) score += 10
  score = Math.max(0, Math.min(100, score - out.filter(f => f.level === 'bad').length * 20 - out.filter(f => f.level === 'warn').length * 6))
  return { findings: out, score }
}

const levelIcon = { ok: CheckCircle2, bad: AlertTriangle, warn: AlertTriangle, info: Info }

function MemberList({ items, onAdd, onRemove, placeholder }) {
  const [val, setVal] = useState('')
  const commit = () => { const v = val.trim(); if (v) { onAdd(v); setVal('') } }
  return (
    <div className="lld-members">
      {items.map((m, i) => (
        <span key={i} className="lld-member">{m}<button onClick={() => onRemove(i)} aria-label="Remove"><X size={11} /></button></span>
      ))}
      <input className="lld-member-add" value={val} placeholder={placeholder}
        onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit() } }} onBlur={commit} />
    </div>
  )
}

export default function LldWorkshop() {
  const [classes, setClasses] = useState(STARTER)
  const [review, setReview] = useState(null)
  const dirty = () => setReview(null)
  const update = (id, patch) => { setClasses(cs => cs.map(c => c.id === id ? { ...c, ...patch } : c)); dirty() }
  const addClass = () => { const id = `c${Date.now()}`; setClasses(cs => [...cs, { id, name: 'NewType', stereotype: 'class', fields: [], methods: [], extends: '' }]); dirty() }
  const removeClass = (id) => { setClasses(cs => cs.filter(c => c.id !== id).map(c => c.extends === id ? { ...c, extends: '' } : c)); dirty() }

  return (
    <AppShell crumbs={[{ label: 'LLD Workshop', to: '/lld' }, { label: 'Class designer' }]}>
      <div className="pagehead">
        <span className="eyebrow">LLD Workshop · Class designer</span>
        <h1>{PROBLEM.title}</h1>
        <p className="lede">{PROBLEM.brief}</p>
      </div>

      <div className="lld-grid">
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Requirements</div>
            <ul className="brief"><div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {PROBLEM.reqs.map(r => <li key={r} style={{ listStyle: 'none', display: 'flex', gap: 8, color: 'var(--text-2)', fontSize: 13.5 }}><CheckCircle2 size={14} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} /> {r}</li>)}
            </div></ul>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ fontSize: 17 }}>Class model</h2>
            <button className="btn btn-outline btn-sm" onClick={addClass}><Plus size={14} /> Add type</button>
          </div>

          <div className="lld-classes">
            {classes.map(c => {
              const st = stereo(c.stereotype)
              return (
                <div key={c.id} className="class-card">
                  <div className="class-head">
                    <span className="class-stereo" style={{ color: st.c, background: `color-mix(in srgb, ${st.c} 16%, transparent)` }}><st.icon size={13} /></span>
                    <input className="class-name" value={c.name} onChange={e => update(c.id, { name: e.target.value })} />
                    <select className="class-sel" value={c.stereotype} onChange={e => update(c.id, { stereotype: e.target.value })}>
                      {STEREOTYPES.map(s => <option key={s.k} value={s.k}>{s.label}</option>)}
                    </select>
                    <button className="class-del" onClick={() => removeClass(c.id)} aria-label="Delete type"><Trash2 size={14} /></button>
                  </div>
                  <div className="class-sub">Fields</div>
                  <MemberList items={c.fields} placeholder="+ field: type"
                    onAdd={v => update(c.id, { fields: [...c.fields, v] })}
                    onRemove={i => update(c.id, { fields: c.fields.filter((_, k) => k !== i) })} />
                  <div className="class-sub">Methods</div>
                  <MemberList items={c.methods} placeholder="+ method(): type"
                    onAdd={v => update(c.id, { methods: [...c.methods, v] })}
                    onRemove={i => update(c.id, { methods: c.methods.filter((_, k) => k !== i) })} />
                  <div className="class-rel">
                    <GitFork size={13} />
                    <span>implements / extends</span>
                    <select className="class-sel" value={c.extends} onChange={e => update(c.id, { extends: e.target.value })}>
                      <option value="">—</option>
                      {classes.filter(o => o.id !== c.id).map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <aside>
          <div className="hld-panel" style={{ padding: 0, position: 'sticky', top: 78 }}>
            <div className="hld-panel-h">Design critique</div>
            <div className="pad">
              <button className="btn btn-primary btn-block" onClick={() => setReview(critique(classes))}><Play size={14} /> Analyze design</button>
              {review && (
                <>
                  <div className="metric" style={{ marginTop: 16 }}>
                    <span>Design score</span>
                    <strong style={{ color: review.score >= 80 ? 'var(--green)' : review.score >= 55 ? 'var(--amber)' : 'var(--rose)' }}>{review.score}/100</strong>
                  </div>
                  <div className="meter" style={{ marginTop: 8 }}><i style={{ width: `${review.score}%` }} /></div>
                  <div className="findings" style={{ marginTop: 16 }}>
                    {review.findings.map((f, i) => {
                      const I = levelIcon[f.level] || Info
                      return <div key={i} className={`finding ${f.level}`}><I size={13} /><span>{f.text}</span></div>
                    })}
                  </div>
                  <div className="model-note">Critique checks object-modelling heuristics: abstraction (DIP), single responsibility, anemic services, orphaned types and the strategy shape. Deterministic from the model.</div>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  )
}
