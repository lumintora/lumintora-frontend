import { useState, useEffect, useRef } from 'react'
import AppShell from '../components/AppShell'
import { Swords, Clock, ArrowRight, RotateCcw, Trophy, Check, X } from 'lucide-react'

/* Design Arena — timed design-decision challenges. Original trade-off scenarios,
   deterministic scoring, progressive difficulty. A decision drill, not a canvas:
   it trains the reasoning an interviewer probes. */

const LEVELS = [
  { id: 'warmup', name: 'Warm-up', sub: 'Fundamentals under light time pressure', secs: 45 },
  { id: 'interview', name: 'Interview', sub: 'Real trade-offs at interview pace', secs: 35 },
  { id: 'senior', name: 'Senior', sub: 'Subtle failure modes, tight clock', secs: 30 },
]

const BANK = {
  warmup: [
    { dim: 'Caching', q: 'Reads outnumber writes 100:1 and p99 must drop. First move?',
      ctx: 'A single Postgres is serving every read directly; latency is in the hundreds of ms.',
      opts: ['Add a read-through cache for hot keys', 'Vertically scale the database', 'Add more API servers', 'Switch to NoSQL'],
      correct: 0, explain: 'A read-heavy workload is the textbook case for a cache: it cuts p99 and offloads the DB far more cheaply than scaling the database or rewriting the datastore.' },
    { dim: 'Availability', q: 'One API server is a single point of failure. Fix it.',
      ctx: 'Traffic is stateless HTTP; one instance currently handles everything.',
      opts: ['Put a load balancer in front of 2+ instances', 'Add a bigger instance', 'Add a cache', 'Add a message queue'],
      correct: 0, explain: 'Removing a SPOF means redundancy behind a load balancer — multiple stateless instances so any one can fail without downtime.' },
    { dim: 'Consistency', q: 'A like counter is occasionally stale for a second. Acceptable?',
      ctx: 'The counter is served from replicas that lag the primary slightly.',
      opts: ['Yes — eventual consistency is fine here', 'No — force strong consistency everywhere', 'No — remove the replicas', 'No — cache it longer'],
      correct: 0, explain: 'A like counter tolerates brief staleness. Reserve strong consistency for data where a stale read is harmful (balances, inventory), not for vanity counters.' },
    { dim: 'Storage', q: 'Estimating 5-year storage, you computed raw bytes. What’s missing?',
      ctx: 'writes/day × bytes × 365 × 5 gave you the raw figure.',
      opts: ['Multiply by the replication factor', 'Divide by peak factor', 'Add latency budget', 'Nothing — that’s final'],
      correct: 0, explain: 'Durable systems keep multiple copies; forgetting the replication factor (often ×3) undercounts real storage by the same factor.' },
  ],
  interview: [
    { dim: 'Idempotency', q: 'A payment API client retries on timeout. How do you avoid double charges?',
      ctx: 'The network drops responses occasionally; clients retry automatically.',
      opts: ['Require an idempotency key per request', 'Trust exactly-once delivery', 'Disable retries', 'Add a longer timeout'],
      correct: 0, explain: 'Exactly-once delivery is a myth across networks. An idempotency key lets the server dedupe retries, making the operation safe to repeat.' },
    { dim: 'Sharding', q: 'One shard runs hot while others idle. Most likely cause?',
      ctx: 'You sharded a social graph by a key with very uneven popularity.',
      opts: ['A high-cardinality / skewed shard key', 'Too few API servers', 'Cache is too small', 'Replication lag'],
      correct: 0, explain: 'Hot partitions come from skewed keys (e.g. a celebrity user). Fix with a better key, salting, or splitting the hot tenant out.' },
    { dim: 'Resilience', q: 'A downstream service is slow and your threads are piling up. Best guard?',
      ctx: 'Requests to a dependency are timing out and exhausting your thread pool.',
      opts: ['Circuit breaker + timeouts + bulkheads', 'Infinite retries', 'A bigger thread pool', 'Cache the dependency'],
      correct: 0, explain: 'Fail fast: a circuit breaker stops hammering a sick dependency, timeouts bound waits, and bulkheads isolate the blast radius so one dependency can’t sink everything.' },
    { dim: 'Consistency', q: 'Cross-region strong consistency is hurting write latency. Pragmatic call?',
      ctx: 'Writes must round-trip to a quorum across continents.',
      opts: ['Keep strong only where needed; relax the rest', 'Make everything eventually consistent', 'Add more regions', 'Cache writes'],
      correct: 0, explain: 'PACELC’s “else” branch: in normal operation you trade latency vs consistency. Apply strong consistency to the few operations that need it and relax the rest.' },
  ],
  senior: [
    { dim: 'Migration', q: 'You must change a hot column’s type with zero downtime. Approach?',
      ctx: 'The table is written to continuously by live traffic.',
      opts: ['Expand/contract: add new col, dual-write, backfill, switch, drop', 'ALTER the column in place', 'Take a maintenance window', 'Create a new database'],
      correct: 0, explain: 'Expand/contract (dual-write + backfill + cutover) migrates without a lock or downtime; an in-place ALTER on a hot table risks a long lock and an outage.' },
    { dim: 'Backpressure', q: 'A traffic spike is overflowing your queue and memory. Right response?',
      ctx: 'Producers are outpacing consumers and lag is unbounded.',
      opts: ['Apply backpressure / shed load at the edge', 'Buffer everything in memory', 'Retry failed messages immediately', 'Scale the database'],
      correct: 0, explain: 'Unbounded buffering just moves the failure to OOM. Backpressure (or load shedding) keeps the system stable by refusing work it can’t absorb.' },
    { dim: 'Observability', q: 'An intermittent latency spike is hard to reproduce. Best first signal?',
      ctx: 'It happens a few times a day with no obvious trigger.',
      opts: ['Distributed traces to find the slow span', 'More dashboards', 'Add logging everywhere', 'Increase sampling to 100%'],
      correct: 0, explain: 'Traces follow one request across services and surface exactly which span is slow — far faster than grepping logs or staring at aggregate dashboards.' },
    { dim: 'Reliability', q: 'Your SLO is 99.9%. A release will likely cost error budget. Decision?',
      ctx: 'You’re mid-month with budget remaining and a risky but valuable change.',
      opts: ['Ship behind a progressive rollout and watch the budget', 'Block all releases', 'Ignore the SLO', 'Lower the SLO'],
      correct: 0, explain: 'Error budgets exist to be spent deliberately. A progressive rollout with monitoring lets you ship value while bounding the risk to the SLO.' },
  ],
}

export default function DesignArena() {
  const [level, setLevel] = useState(null)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [answers, setAnswers] = useState([])
  const [time, setTime] = useState(0)
  const timer = useRef(null)

  const qs = level ? BANK[level.id] : []
  const q = qs[i]
  const done = level && i >= qs.length

  useEffect(() => {
    if (!level || picked != null || done) return
    setTime(level.secs)
    timer.current = setInterval(() => setTime(t => {
      if (t <= 1) { clearInterval(timer.current); choose(-1); return 0 }
      return t - 1
    }), 1000)
    return () => clearInterval(timer.current)
  }, [level, i, picked, done]) // eslint-disable-line

  const start = (lv) => { setLevel(lv); setI(0); setPicked(null); setAnswers([]) }
  const choose = (idx) => {
    if (picked != null) return
    clearInterval(timer.current)
    setPicked(idx)
    setAnswers(a => [...a, { dim: q.dim, correct: idx === q.correct, timedOut: idx === -1 }])
  }
  const next = () => { setPicked(null); setI(n => n + 1) }
  const restart = () => { setLevel(null); setI(0); setPicked(null); setAnswers([]) }

  if (!level) {
    return (
      <AppShell crumbs={[{ label: 'Design Arena' }]}>
        <div className="pagehead">
          <span className="eyebrow">Design Arena</span>
          <h1>Timed design challenges</h1>
          <p className="lede">Make real engineering trade-offs against the clock. Each round scores your decisions and shows exactly why the strong answer wins — the reasoning an interviewer is actually testing.</p>
        </div>
        <div className="arena-start">
          <div className="arena-levels">
            {LEVELS.map(lv => (
              <button key={lv.id} className="arena-level" onClick={() => start(lv)}>
                <span className="n">{lv.id === 'warmup' ? '◔' : lv.id === 'interview' ? '◑' : '●'}</span>
                <span style={{ flex: 1 }}><b>{lv.name}</b><small>{lv.sub}</small></span>
                <span className="chip"><Clock size={12} /> {lv.secs}s / question</span>
                <ArrowRight size={16} color="var(--text-3)" />
              </button>
            ))}
          </div>
        </div>
      </AppShell>
    )
  }

  if (done) {
    const correct = answers.filter(a => a.correct).length
    const pct = Math.round((correct / qs.length) * 100)
    const byDim = {}
    answers.forEach(a => { byDim[a.dim] = byDim[a.dim] || { t: 0, c: 0 }; byDim[a.dim].t++; if (a.correct) byDim[a.dim].c++ })
    return (
      <AppShell crumbs={[{ label: 'Design Arena', to: '/arena' }, { label: level.name }]}>
        <div className="arena-run">
          <div className="arena-score">
            <Trophy size={30} color="var(--accent-ink)" />
            <div className="big" style={{ color: pct >= 75 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--rose)' }}>{pct}%</div>
            <div style={{ color: 'var(--text-2)' }}>{correct} of {qs.length} correct · {level.name}</div>
          </div>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 14 }}>By competency</div>
            <div className="comp-list">
              {Object.entries(byDim).map(([dim, s]) => (
                <div key={dim} className="comp-item">
                  <div className="top"><b>{dim}</b><span>{s.c}/{s.t}</span></div>
                  <div className="meter"><i style={{ width: `${(s.c / s.t) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button className="btn btn-primary" onClick={() => start(level)}><RotateCcw size={15} /> Retry {level.name}</button>
            <button className="btn btn-outline" onClick={restart}>Change level</button>
          </div>
        </div>
      </AppShell>
    )
  }

  const low = time <= 10
  return (
    <AppShell crumbs={[{ label: 'Design Arena', to: '/arena' }, { label: level.name }]}>
      <div className="arena-run">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="chip">Question {i + 1} / {qs.length}</span>
          <span className={`arena-timer ${low ? 'low' : ''}`}><Clock size={14} /> {picked != null ? '—' : `0:${String(time).padStart(2, '0')}`}</span>
        </div>
        <div className="meter thin" style={{ marginTop: 12 }}><i style={{ width: `${((i) / qs.length) * 100}%` }} /></div>

        <span className="chip accent" style={{ marginTop: 20 }}>{q.dim}</span>
        <div className="arena-q">{q.q}</div>
        <div className="arena-ctx">{q.ctx}</div>

        <div className="arena-opts">
          {q.opts.map((o, idx) => {
            let cls = ''
            if (picked != null) { if (idx === q.correct) cls = 'correct'; else if (idx === picked) cls = 'wrong' }
            return (
              <button key={idx} className={`arena-opt ${cls}`} onClick={() => choose(idx)} disabled={picked != null}>
                <span className="mark">{picked != null && idx === q.correct ? <Check size={13} /> : picked === idx ? <X size={13} /> : String.fromCharCode(65 + idx)}</span>
                <span>{o}</span>
              </button>
            )
          })}
        </div>

        {picked != null && (
          <>
            <div className="arena-expl">
              {picked === -1 ? <b>Time’s up. </b> : picked === q.correct ? <b style={{ color: 'var(--green)' }}>Correct. </b> : <b style={{ color: 'var(--rose)' }}>Not quite. </b>}
              {q.explain}
            </div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={next}>
              {i + 1 >= qs.length ? 'See results' : 'Next question'} <ArrowRight size={15} />
            </button>
          </>
        )}
      </div>
    </AppShell>
  )
}
