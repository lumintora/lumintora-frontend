import { useState } from 'react'
import AppShell from '../components/AppShell'
import { FlaskConical, Database, Zap, Layers, Check, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react'

/* Engineering Labs — deterministic production-incident simulations. Each
   scenario has baseline metrics and mitigations with fixed multipliers; the
   resulting metrics are computed, not faked, and reproduce exactly. */

const SCENARIOS = [
  {
    id: 'db', icon: Database, title: 'Database bottleneck',
    sub: 'Reads are overwhelming the primary; p99 and errors are climbing.',
    metrics: [
      { k: 'p99', label: 'p99 latency', unit: 'ms', base: 2400, target: 200, lower: true },
      { k: 'err', label: 'Error rate', unit: '%', base: 18, target: 2, lower: true },
      { k: 'tps', label: 'Throughput', unit: 'req/s', base: 9000, target: 45000, lower: false },
    ],
    mitigations: [
      { id: 'cache', label: 'Add a read cache', desc: 'Redis in front of hot reads (cache-aside).', fx: { p99: 0.12, tps: 3.2, err: 0.5 } },
      { id: 'replica', label: 'Add a read replica', desc: 'Route reads off the primary; failover ready.', fx: { tps: 1.8, err: 0.7, p99: 0.8 } },
      { id: 'pool', label: 'Bound the connection pool', desc: 'Cap + queue connections to stop overload errors.', fx: { err: 0.2, p99: 0.85 } },
      { id: 'index', label: 'Add the missing index', desc: 'Covering index on the hot query path.', fx: { p99: 0.5, tps: 1.3 } },
    ],
  },
  {
    id: 'stampede', icon: Zap, title: 'Cache stampede',
    sub: 'A hot key expired and thousands of misses are hammering the DB at once.',
    metrics: [
      { k: 'p99', label: 'p99 latency', unit: 'ms', base: 1800, target: 250, lower: true },
      { k: 'err', label: 'Error rate', unit: '%', base: 12, target: 2, lower: true },
      { k: 'load', label: 'DB load', unit: '%', base: 95, target: 55, lower: true },
    ],
    mitigations: [
      { id: 'coalesce', label: 'Request coalescing', desc: 'Single-flight: one miss repopulates, the rest wait.', fx: { p99: 0.25, load: 0.4, err: 0.4 } },
      { id: 'jitter', label: 'Jittered TTLs', desc: 'Spread expiries so keys don’t die together.', fx: { load: 0.7, p99: 0.8 } },
      { id: 'early', label: 'Probabilistic early refresh', desc: 'Refresh hot keys just before expiry.', fx: { p99: 0.6, load: 0.75 } },
      { id: 'breaker', label: 'Circuit breaker', desc: 'Shed load to the DB when it’s saturated.', fx: { err: 0.3 } },
    ],
  },
  {
    id: 'queue', icon: Layers, title: 'Queue backlog',
    sub: 'Consumers can’t keep up; the lag is growing and processing is slow.',
    metrics: [
      { k: 'lag', label: 'Consumer lag', unit: 'msgs', base: 450000, target: 20000, lower: true },
      { k: 'p99', label: 'Processing p99', unit: 'ms', base: 900, target: 400, lower: true },
      { k: 'tps', label: 'Consume rate', unit: 'msg/s', base: 2000, target: 14000, lower: false },
    ],
    mitigations: [
      { id: 'scale', label: 'Scale out consumers', desc: 'More partitions + consumer instances.', fx: { tps: 4, lag: 0.1 } },
      { id: 'batch', label: 'Batch processing', desc: 'Process N messages per poll, fewer round-trips.', fx: { tps: 2, p99: 0.7 } },
      { id: 'backpressure', label: 'Backpressure', desc: 'Slow producers when lag exceeds a threshold.', fx: { lag: 0.5, p99: 0.6 } },
      { id: 'dlq', label: 'Dead-letter queue', desc: 'Park poison messages so they stop blocking.', fx: { lag: 0.8 } },
    ],
  },
]

const fmt = (n) => n >= 1000 ? (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : (n / 1000).toFixed(n % 1000 ? 1 : 0) + 'k') : n.toFixed(n < 10 ? 1 : 0)

export default function EngineeringLabs() {
  const [scnId, setScnId] = useState('db')
  const [on, setOn] = useState({})
  const scn = SCENARIOS.find(s => s.id === scnId)
  const active = scn.mitigations.filter(m => on[m.id])

  const toggle = (id) => setOn(o => ({ ...o, [id]: !o[id] }))
  const switchScn = (id) => { setScnId(id); setOn({}) }

  const results = scn.metrics.map(m => {
    let v = m.base
    active.forEach(mit => { if (mit.fx[m.k] != null) v *= mit.fx[m.k] })
    const pass = m.lower ? v <= m.target : v >= m.target
    const progress = m.lower
      ? Math.max(0, Math.min(100, ((m.base - v) / (m.base - m.target)) * 100))
      : Math.max(0, Math.min(100, ((v - m.base) / (m.target - m.base)) * 100))
    return { ...m, v, pass, progress }
  })
  const resolved = results.every(r => r.pass)

  return (
    <AppShell crumbs={[{ label: 'Engineering Labs' }]}>
      <div className="pagehead">
        <span className="eyebrow">Engineering Labs</span>
        <h1>Incident simulations</h1>
        <p className="lede">Diagnose a failing production system and apply mitigations. Every metric is computed from a deterministic model — the same choices always resolve the incident the same way.</p>
      </div>

      <div className="lab-grid">
        <aside className="lab-scenarios">
          {SCENARIOS.map(s => (
            <button key={s.id} className={`lab-scn ${s.id === scnId ? 'active' : ''}`} onClick={() => switchScn(s.id)}>
              <span className="ico"><s.icon size={16} /></span>
              <span><b>{s.title}</b><small>{s.sub}</small></span>
            </button>
          ))}
        </aside>

        <div>
          <div className="lab-metrics">
            {results.map(r => (
              <div key={r.k} className="lab-metric">
                <div className="k">{r.label}<span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: r.pass ? 'var(--green)' : 'var(--amber)' }}>{r.pass ? 'OK' : `↯ ${r.lower ? '≤' : '≥'} ${fmt(r.target)}`}</span></div>
                <div className="v" style={{ color: r.pass ? 'var(--green)' : 'var(--text)' }}>{fmt(r.v)}<span style={{ fontSize: 12, color: 'var(--text-3)' }}> {r.unit}</span></div>
                <div className="bar"><i style={{ width: `${r.progress}%`, background: r.pass ? 'var(--green)' : 'linear-gradient(90deg, var(--amber), var(--rose))' }} /></div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11 }}>
            <h2 style={{ fontSize: 16 }}>Mitigations</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => setOn({})}><RotateCcw size={13} /> Reset</button>
          </div>
          <div className="lab-mits">
            {scn.mitigations.map(m => (
              <div key={m.id} className={`lab-mit ${on[m.id] ? 'on' : ''}`} onClick={() => toggle(m.id)}>
                <span className="box"><Check size={12} /></span>
                <span><b>{m.label}</b><small>{m.desc}</small></span>
              </div>
            ))}
          </div>

          <div className="lab-log">
            <span style={{ color: 'var(--text-3)' }}>$ incident --scenario {scn.id}</span>{'\n'}
            {active.length === 0
              ? <span className="warn">[!] no mitigations applied — system is degraded</span>
              : active.map(m => <span key={m.id}>{'\n'}<span className="ok">[+]</span> {m.label}</span>)}
            {'\n'}
            {resolved
              ? <span className="ok">{'\n'}✓ incident resolved — all SLOs met</span>
              : <span className="bad">{'\n'}✗ {results.filter(r => !r.pass).length} metric(s) still out of SLO</span>}
          </div>

          <div className={`note ${resolved ? 'ok' : ''}`} style={{ marginTop: 14 }}>
            {resolved
              ? <><CheckCircle2 size={14} /> Resolved. Note which mitigations moved which metric — that mapping is the lesson.</>
              : <><AlertTriangle size={14} /> Not resolved yet. Each mitigation targets specific metrics; combine them to meet every SLO.</>}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
