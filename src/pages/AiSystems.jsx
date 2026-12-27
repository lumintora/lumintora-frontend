import { useState } from 'react'
import AppShell from '../components/AppShell'
import Seo from '../components/Seo'
import {
  BrainCircuit, ArrowLeft, Check, AlertTriangle,
  FileText, Binary, Database, Search, ListFilter, Sparkles,
  Network, Server, Gauge, Activity, Shield, Boxes, Workflow, Cpu,
} from 'lucide-react'

/* AI/ML Systems — a reference-architecture library. Each architecture is the
   component stack plus the engineering decisions and failure modes that matter
   in production. Concise and structural, not an essay. */

const ARCHS = [
  {
    id: 'rag', icon: Search, c: 'var(--green)', title: 'RAG retrieval pipeline',
    sub: 'Ground an LLM in your own corpus with retrieval + reranking.',
    stack: [
      { icon: FileText, label: 'Ingest & chunk', note: 'Normalise docs; chunk by structure, not fixed tokens.' },
      { icon: Binary, label: 'Embed', note: 'Batch embeddings; version the model — re-embed on change.' },
      { icon: Database, label: 'Vector index', note: 'HNSW/IVF; hybrid with keyword (BM25) for recall.' },
      { icon: Search, label: 'Retriever', note: 'Top-k + metadata filters; dedupe near-identical chunks.' },
      { icon: ListFilter, label: 'Reranker', note: 'Cross-encoder reorders; cut the context you send.' },
      { icon: Sparkles, label: 'LLM + cite', note: 'Answer with citations; refuse when retrieval is weak.' },
    ],
    decisions: ['Chunking strategy drives recall more than the model does', 'Hybrid (dense + sparse) beats pure vector on names/IDs', 'Rerank, then send fewer tokens — cheaper and more accurate', 'Evaluate retrieval (hit-rate, MRR) separately from generation'],
    risks: ['Stale index after source changes', 'Lost-in-the-middle on long contexts', 'Confident answers from irrelevant chunks'],
  },
  {
    id: 'serving', icon: Server, c: 'var(--accent)', title: 'Online model serving',
    sub: 'Low-latency inference that scales with real traffic.',
    stack: [
      { icon: Network, label: 'API gateway', note: 'Auth, rate limit, per-tenant quotas.' },
      { icon: Workflow, label: 'Model router', note: 'Route by model/version; shadow + canary traffic.' },
      { icon: Cpu, label: 'Inference server', note: 'Continuous/dynamic batching; quantize where quality holds.' },
      { icon: Gauge, label: 'Cache', note: 'Cache identical prompts / embeddings to skip compute.' },
      { icon: Activity, label: 'Autoscaler', note: 'Scale on queue depth + GPU util, not just CPU.' },
      { icon: Activity, label: 'Observability', note: 'Token latency, cost/req, saturation, error classes.' },
    ],
    decisions: ['Batch aggressively — throughput per GPU dominates cost', 'Autoscale on queue depth; CPU is a poor GPU-load signal', 'Canary new model versions behind the router', 'Separate p50 vs p99 — batching trades one for the other'],
    risks: ['Cold-start latency on scale-up', 'Head-of-line blocking from one huge request', 'Silent quality regression after a model swap'],
  },
  {
    id: 'agent', icon: Workflow, c: 'var(--cyan)', title: 'LLM agent runtime',
    sub: 'Tool-calling agents that stay bounded and safe.',
    stack: [
      { icon: Workflow, label: 'Orchestrator', note: 'Plan → act → observe loop with a hard step budget.' },
      { icon: Boxes, label: 'Tool registry', note: 'Typed schemas; validate args before execution.' },
      { icon: Database, label: 'Memory', note: 'Short-term scratch + retrieved long-term memory.' },
      { icon: Shield, label: 'Guardrails', note: 'Input/output filters; prompt-injection defence on tool results.' },
      { icon: Sparkles, label: 'LLM', note: 'Function-calling model; deterministic where possible.' },
      { icon: Activity, label: 'Tracing', note: 'Trace every step — tokens, tools, decisions — for replay.' },
    ],
    decisions: ['Bound the loop (max steps + cost) to stop runaways', 'Validate tool args against a schema before running them', 'Treat tool output as untrusted — it can carry injection', 'Trace every step; agents are undebuggable without replay'],
    risks: ['Infinite tool loops burning cost', 'Prompt injection via retrieved/tool content', 'Non-determinism making incidents unreproducible'],
  },
  {
    id: 'training', icon: Boxes, c: 'var(--amber)', title: 'Feature & training pipeline',
    sub: 'Reproducible training with offline/online parity.',
    stack: [
      { icon: Database, label: 'Data lake', note: 'Versioned raw + curated datasets; lineage tracked.' },
      { icon: Boxes, label: 'Feature store', note: 'One definition serves training and inference — parity.' },
      { icon: Cpu, label: 'Distributed trainer', note: 'Data/model parallel; checkpoint for resumability.' },
      { icon: Database, label: 'Model registry', note: 'Versioned artifacts + metrics + the data they saw.' },
      { icon: Gauge, label: 'Eval harness', note: 'Held-out + behavioural tests gate promotion.' },
      { icon: Activity, label: 'Deploy + monitor', note: 'Canary; watch for data & concept drift.' },
    ],
    decisions: ['Offline/online feature parity or you get train-serve skew', 'Version data with the model — metrics are meaningless otherwise', 'Gate promotion on evals, not on “it trained”', 'Monitor drift; models rot as the world changes'],
    risks: ['Train-serve skew from divergent features', 'Unreproducible runs (unversioned data)', 'Silent drift degrading quality over weeks'],
  },
]

export default function AiSystems() {
  const [openId, setOpenId] = useState(null)
  const a = ARCHS.find(x => x.id === openId)

  if (a) {
    return (
      <AppShell crumbs={[{ label: 'AI/ML Systems', to: '/ai-systems' }, { label: a.title }]}>
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }} onClick={() => setOpenId(null)}><ArrowLeft size={14} /> AI/ML Systems</button>
        <div className="pagehead">
          <span className="eyebrow">Reference architecture</span>
          <h1>{a.title}</h1>
          <p className="lede">{a.sub}</p>
        </div>
        <div className="ref-detail">
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>The stack</div>
            <div className="ref-stack">
              {a.stack.map((n, i) => (
                <div key={i} className="ref-node">
                  <span className="ico" style={{ background: `color-mix(in srgb, ${a.c} 16%, transparent)`, color: a.c }}><n.icon size={16} /></span>
                  <span><b>{n.label}</b><small>{n.note}</small></span>
                </div>
              ))}
            </div>
          </div>
          <aside>
            <div className="card" style={{ marginBottom: 14 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>Key decisions</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {a.decisions.map(d => <div key={d} style={{ display: 'flex', gap: 9, fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}><Check size={15} color="var(--accent-ink)" style={{ flexShrink: 0, marginTop: 1 }} />{d}</div>)}
              </div>
            </div>
            <div className="card">
              <div className="eyebrow" style={{ marginBottom: 12 }}>Failure modes</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {a.risks.map(r => <div key={r} style={{ display: 'flex', gap: 9, fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}><AlertTriangle size={15} color="var(--amber)" style={{ flexShrink: 0, marginTop: 1 }} />{r}</div>)}
              </div>
            </div>
          </aside>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell crumbs={[{ label: 'AI/ML Systems' }]}>
      <Seo
        title="AI/ML Systems Design — Production ML Architecture (RAG, Serving, Agents) | Lumintora"
        description="Learn AI/ML systems design: production reference architectures for RAG pipelines, low-latency model serving, agents and training — the real component stacks, key decisions and failure modes. Free, no sign-in."
        path="/ai-systems"
      />
      <div className="pagehead">
        <span className="eyebrow">AI/ML Systems</span>
        <h1>Production AI engineering</h1>
        <p className="lede">The infrastructure around models — serving, retrieval, agents and training. Each reference architecture is the real component stack plus the decisions and failure modes that decide whether it survives production.</p>
      </div>
      <div className="curr-grid">
        {ARCHS.map(x => (
          <button key={x.id} className="card hover curr-card" onClick={() => setOpenId(x.id)} style={{ textAlign: 'left' }}>
            <span className="ico" style={{ background: `color-mix(in srgb, ${x.c} 16%, transparent)`, color: x.c }}><x.icon size={19} /></span>
            <h3>{x.title}</h3>
            <p>{x.sub}</p>
            <div className="foot"><span>{x.stack.length} components</span><span>·</span><span>{x.decisions.length} decisions</span></div>
          </button>
        ))}
      </div>
    </AppShell>
  )
}
