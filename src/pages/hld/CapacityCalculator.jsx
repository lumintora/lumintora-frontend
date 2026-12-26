import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import { Gauge, ArrowRight, BookOpen } from 'lucide-react'

const SEC_PER_DAY = 86400

function human(n, unit = '') {
  if (!isFinite(n)) return '—'
  const a = Math.abs(n)
  if (a >= 1e12) return (n / 1e12).toFixed(2) + ' T' + unit
  if (a >= 1e9)  return (n / 1e9).toFixed(2) + ' G' + unit
  if (a >= 1e6)  return (n / 1e6).toFixed(2) + ' M' + unit
  if (a >= 1e3)  return (n / 1e3).toFixed(2) + ' K' + unit
  return n.toFixed(a < 10 ? 2 : 0) + ' ' + unit
}
function bytes(n) {
  const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let i = 0
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++ }
  return n.toFixed(n < 10 ? 2 : 1) + ' ' + u[i]
}

function Field({ label, value, set, min, max, step, suffix }) {
  return (
    <div className="calc-field">
      <label>{label}</label>
      <div className="row">
        <input type="range" min={min} max={max} step={step} value={value} onChange={e => set(Number(e.target.value))} />
        <span className="val">{value.toLocaleString()}{suffix}</span>
      </div>
    </div>
  )
}

export default function CapacityCalculator() {
  const [dau, setDau] = useState(10_000_000)
  const [actions, setActions] = useState(10)         // actions / user / day
  const [rwRatio, setRwRatio] = useState(100)        // reads : writes
  const [peak, setPeak] = useState(3)                // peak multiplier
  const [recBytes, setRecBytes] = useState(500)      // bytes / write
  const [retention, setRetention] = useState(5)      // years
  const [replication, setReplication] = useState(3)  // copies

  const totalActions = dau * actions
  const writesPerDay = totalActions / (rwRatio + 1)    // split actions into r/w by ratio
  const readsPerDay = totalActions - writesPerDay
  const avgW = writesPerDay / SEC_PER_DAY
  const peakW = avgW * peak
  const avgR = readsPerDay / SEC_PER_DAY
  const peakR = avgR * peak
  const rawStorage = writesPerDay * recBytes * 365 * retention
  const replStorage = rawStorage * replication
  const ingressBW = peakW * recBytes               // bytes/s written at peak
  const egressBW = peakR * recBytes                // bytes/s read at peak

  const out = [
    { k: 'Avg write QPS', v: human(avgW) },
    { k: 'Peak write QPS', v: human(peakW) },
    { k: 'Avg read QPS', v: human(avgR) },
    { k: 'Peak read QPS', v: human(peakR) },
    { k: `Storage (${retention}yr, raw)`, v: bytes(rawStorage) },
    { k: `Storage (× ${replication} replicas)`, v: bytes(replStorage) },
    { k: 'Peak ingress', v: bytes(ingressBW) + '/s' },
    { k: 'Peak egress', v: bytes(egressBW) + '/s' },
  ]

  return (
    <AppShell crumbs={[{ label: 'HLD Studio', to: '/hld' }, { label: 'Capacity Calculator' }]}>
      <div className="pagehead">
        <span className="eyebrow">HLD · Capacity Calculator</span>
        <h1>Back-of-the-envelope estimation</h1>
        <p className="lede">Move the inputs and watch traffic, storage and bandwidth fall out. Every number comes from the formulas below — reproducible, not simulated.</p>
      </div>

      <div className="calc">
        <div className="card">
          <div className="eyebrow" style={{ marginBottom: 16 }}>Inputs</div>
          <Field label="Daily active users" value={dau} set={setDau} min={100000} max={500000000} step={100000} />
          <Field label="Actions / user / day" value={actions} set={setActions} min={1} max={200} step={1} />
          <Field label="Read : write ratio" value={rwRatio} set={setRwRatio} min={1} max={1000} step={1} suffix=":1" />
          <Field label="Peak multiplier" value={peak} set={setPeak} min={1} max={10} step={1} suffix="×" />
          <Field label="Bytes per write" value={recBytes} set={setRecBytes} min={50} max={10000} step={50} suffix=" B" />
          <Field label="Retention (years)" value={retention} set={setRetention} min={1} max={10} step={1} suffix="yr" />
          <Field label="Replication factor" value={replication} set={setReplication} min={1} max={5} step={1} suffix="×" />
        </div>

        <div>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 16 }}>Estimate</div>
            <div className="calc-out">
              {out.map(o => (
                <div key={o.k} className="row"><span>{o.k}</span><b>{o.v}</b></div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>The formulas</div>
            <pre className="formula" style={{ margin: 0 }}>{`writes/day = DAU × actions ÷ (ratio + 1)
reads/day  = DAU × actions − writes/day
QPS (avg)  = per-day ÷ 86,400
QPS (peak) = QPS(avg) × peak
storage    = writes/day × bytes × 365 × years
           × replication
bandwidth  = peak QPS × bytes (per second)`}</pre>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
        <Link to="/hld/capacity/back-of-envelope" className="btn btn-outline"><BookOpen size={15} /> Read the method</Link>
        <Link to="/hld/canvas" className="btn btn-primary"><Gauge size={15} /> Take it to the canvas <ArrowRight size={15} /></Link>
      </div>
    </AppShell>
  )
}
