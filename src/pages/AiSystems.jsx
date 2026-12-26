import Pillar from './Pillar'

export default function AiSystems() {
  return (
    <Pillar
      eyebrow="AI/ML Systems"
      title="Production AI engineering"
      lede="The infrastructure around models: data pipelines, serving, retrieval, evaluation and reliability — the parts that decide whether an AI product survives contact with production."
      planned={[
        { title: 'Serving & inference', desc: 'Online vs batch, GPU scheduling, autoscaling and inference-cost optimisation.' },
        { title: 'RAG & retrieval', desc: 'Embeddings, vector databases, reranking and honest retrieval evaluation.' },
        { title: 'Training infrastructure', desc: 'Feature stores, distributed training, model registries and reproducibility.' },
        { title: 'LLM orchestration', desc: 'Agentic workflows, memory systems and tool-calling architectures.' },
        { title: 'Observability & drift', desc: 'LLM tracing, eval harnesses, drift detection and quality monitoring.' },
        { title: 'AI reliability & security', desc: 'Multi-tenant inference, prompt-injection defence and graceful degradation.' },
      ]}
    />
  )
}
