// ════════════════════════════════════════════════════════════════════
//  HLD curriculum — original, engineering-grade content.
//  Each topic carries prerequisites, an explanation built from blocks,
//  common mistakes and an assessment rubric. `status: 'ready'` topics
//  have full reader content; `outline' topics are scheduled, and the UI
//  says so honestly rather than faking a lesson.
//  Block kinds the reader renders: h3, p, ul, callout, warn, formula.
// ════════════════════════════════════════════════════════════════════

export const SECTIONS = [
  { key: 'foundations',  title: 'Foundations',          blurb: 'Requirements, SLIs, consistency and the vocabulary every design argument is built on.' },
  { key: 'capacity',     title: 'Capacity Engineering', blurb: 'Turn a traffic figure into servers, storage and bandwidth with defensible arithmetic.' },
  { key: 'architecture', title: 'Architecture',         blurb: 'Gateways, caches, replication, sharding, queues — and when each one is the wrong tool.' },
  { key: 'distributed',  title: 'Distributed Systems',  blurb: 'Consensus, idempotency, retries and the failure modes that only appear at scale.' },
  { key: 'reliability',  title: 'Reliability',          blurb: 'SLOs, graceful degradation, multi-region and designing for the day a node dies.' },
  { key: 'advanced',     title: 'Advanced Design',      blurb: 'Multi-tenancy, hot partitions, zero-downtime migrations and cost under pressure.' },
]

export const TOPICS = {
  foundations: [
    {
      key: 'nfrs',
      title: 'Functional vs. non-functional requirements',
      summary: 'Separate what the system does from how well it must do it — the split that drives every later decision.',
      minutes: 14, status: 'ready', prereqs: [],
      sections: [
        { h: 'Why the split decides your architecture', body: [
          { p: 'A **functional requirement** states a behaviour the system must have: "a user can shorten a URL", "an order can be refunded". A **non-functional requirement (NFR)** states a quality that behaviour must hold to: "redirects resolve in under 50ms at p99", "no committed order is ever lost".' },
          { p: 'Beginners design to the functional list and bolt on the rest. Senior engineers do the opposite: the functional list is usually small and obvious, while the NFRs — latency, availability, durability, consistency, cost — are what force a load balancer, a cache, a replica or a queue into the diagram. The NFRs are the design.' },
          { callout: 'Interview tell: if you can state the NFRs as numbers before you draw a box, you are reasoning like an engineer. "Low latency" is a wish; "p99 < 50ms at 50k RPS" is a specification you can test a design against.' },
        ]},
        { h: 'The five NFRs that carry most designs', body: [
          { ul: [
            '**Latency** — how long one request takes. Always quote a percentile (p50/p99), never an average; averages hide the tail that users actually feel.',
            '**Throughput** — requests per second the system sustains. Separate reads from writes; their ratio decides whether you cache.',
            '**Availability** — fraction of time the system serves correctly, e.g. 99.9% ≈ 43 min downtime / month. Each extra nine roughly 10× the cost.',
            '**Durability** — probability committed data survives. "11 nines" (S3) means designing for disk, node and region loss, not uptime.',
            '**Consistency** — how quickly and uniformly a write becomes visible. Trades directly against availability under partition (see CAP).',
          ]},
        ]},
        { h: 'Common mistakes', body: [
          { ul: [
            'Quoting averages instead of percentiles, hiding a brutal tail latency.',
            'Treating availability and durability as the same thing — a system can be up while silently losing data, or durable while unreachable.',
            'Gold-plating: designing for 99.999% when the product needs 99.9%, paying 100× for nines nobody asked for.',
          ]},
        ]},
        { h: 'Assessment rubric', body: [
          { ul: [
            'States each NFR as a measurable number with the right unit and percentile.',
            'Derives at least one architectural component directly from an NFR ("reads dominate → cache").',
            'Identifies which NFRs conflict for this system and names the trade-off, rather than claiming to maximise all of them.',
          ]},
        ]},
      ],
    },
    {
      key: 'cap',
      title: 'CAP, PACELC and consistency models',
      summary: 'What you actually give up under a network partition — and the PACELC half everyone forgets.',
      minutes: 16, status: 'ready', prereqs: ['nfrs'],
      sections: [
        { h: 'CAP, stated precisely', body: [
          { p: 'CAP says that when a **network partition (P)** splits your nodes, you must choose between **consistency (C)** — every read sees the latest write — and **availability (A)** — every request gets a non-error response. You cannot have both for the duration of the partition. That is the whole theorem; it says nothing about normal operation.' },
          { warn: 'The famous mistake: "pick 2 of 3." Partitions are not optional in a distributed system — the network *will* drop packets. P is a given. The real choice is only C-vs-A, and only while partitioned.' },
        ]},
        { h: 'PACELC — the half CAP leaves out', body: [
          { p: 'CAP only describes behaviour during a partition, which is rare. **PACELC** extends it: if Partitioned, choose A or C; **Else** (normal operation), choose between **Latency (L)** and **Consistency (C)**.' },
          { formula: 'PACELC:  if (P) then (A | C)  else (L | C)\n\nDynamo/Cassandra →  PA/EL   (available + low-latency, eventual)\nSpanner           →  PC/EC   (consistent always, pays latency)\nMongoDB (default) →  PA/EC   (available on partition, consistent otherwise)' },
          { p: 'This is why Spanner uses atomic clocks and commit-wait: it chooses consistency even in the Else branch, and pays for it in write latency. Cassandra chooses the opposite and gives you tunable consistency per query (ONE, QUORUM, ALL) so you can move the dial per operation.' },
        ]},
        { h: 'Consistency models you should be able to name', body: [
          { ul: [
            '**Strong / linearizable** — reads always see the most recent committed write, as if one copy existed. Easiest to reason about, most expensive.',
            '**Sequential / causal** — operations respect a consistent order (and cause-before-effect), but a read may lag. Enough for comments, feeds, messaging.',
            '**Read-your-writes / monotonic reads** — session guarantees that fix the jarring cases of eventual consistency without full strong consistency.',
            '**Eventual** — replicas converge *eventually* with no ordering promise. Fine for a like counter, dangerous for a bank balance.',
          ]},
          { callout: 'Design move: apply strong consistency only to the sliver of data that needs it (the account balance, the inventory count) and let everything else be eventual. Blanket strong consistency is how systems get slow.' },
        ]},
        { h: 'Common mistakes', body: [
          { ul: [
            'Saying a system "is CP" or "is AP" as a fixed property — most real stores are tunable per request.',
            'Forgetting the Else branch: a design that is consistent under partition but needlessly slow in normal operation is still a bad design.',
            'Promising strong consistency across regions without acknowledging the cross-region round-trip it costs.',
          ]},
        ]},
        { h: 'Assessment rubric', body: [
          { ul: [
            'Correctly frames P as unavoidable and the choice as C-vs-A during partition only.',
            'Uses PACELC to reason about the normal-operation latency/consistency trade, not just partitions.',
            'Assigns a specific consistency model to each data class in the design and justifies it.',
          ]},
        ]},
      ],
    },
    { key: 'availability', title: 'Availability, reliability & the nines', summary: 'What 99.9% vs 99.99% costs, and why availability ≠ reliability ≠ durability.', minutes: 10, status: 'outline', prereqs: ['nfrs'] },
    { key: 'acid', title: 'ACID, transactions & isolation levels', summary: 'Read-committed to serializable, and the anomalies each level still allows.', minutes: 12, status: 'outline', prereqs: ['nfrs'] },
  ],

  capacity: [
    {
      key: 'back-of-envelope',
      title: 'Back-of-the-envelope capacity estimation',
      summary: 'A repeatable method to go from "50k RPS" to servers, storage and bandwidth you can defend.',
      minutes: 15, status: 'ready', prereqs: ['nfrs'],
      sections: [
        { h: 'The point of the estimate', body: [
          { p: 'Capacity math is not about a precise answer — it is about getting within an order of magnitude so you choose the right *shape* of system. Does this fit on one box or need a thousand? Does the data fit in RAM, on one disk, or across a fleet? The arithmetic is deliberately rough, but the method must be reproducible: the same inputs always give the same numbers.' },
        ]},
        { h: 'Numbers worth memorising', body: [
          { formula: 'Latency ladder (orders of magnitude):\n  L1 cache ref ............ 1 ns\n  Main memory ref ......... 100 ns\n  SSD random read ......... 100 µs  (1000× memory)\n  Network round trip (DC) . 500 µs\n  Disk (HDD) seek ......... 10 ms\n  Round trip CA↔NL ........ 150 ms\n\nTime:  1 day ≈ 86,400 s   ·   1 month ≈ 2.5M s' },
          { p: 'From the time figures: a feature doing **1 write/user/day** for **100M daily users** is 100M / 86,400 ≈ **1,160 writes/s average**. Multiply by a peak factor (commonly 2–5×) for the number you actually provision against.' },
        ]},
        { h: 'The standard sequence', body: [
          { ul: [
            '**1. Traffic.** DAU × actions/user/day ÷ 86,400 → average RPS. Apply a peak multiplier (×2–5). Split read vs. write.',
            '**2. Storage.** writes/day × bytes/write × retention (days), then × replication factor. Add an index/overhead fudge (~1.3×).',
            '**3. Bandwidth.** RPS × average payload bytes, both ingress and egress; egress usually dominates and usually costs money.',
            '**4. Memory / cache.** Apply the 80/20 rule: cache the hot ~20% of keys. working-set bytes = hot_keys × value_size.',
            '**5. Compute.** target_RPS ÷ per-node_RPS → node count. Round up, then add headroom for failover (N+1 or N+2).',
          ]},
          { callout: 'Always state your assumptions out loud: "assume 200 bytes/record, 2× peak, 3× replication". The interviewer is grading the method and the honesty of the assumptions, not the final digits.' },
        ]},
        { h: 'Worked example — a URL shortener', body: [
          { formula: 'Assume: 100M new URLs/day, 100:1 read:write, 500-byte row, 5yr retention.\n\nWrites/s  = 100M / 86,400          ≈ 1,160 w/s  (avg)\nReads/s   = 1,160 × 100            ≈ 116,000 r/s → cache territory\nStorage   = 100M × 500B × 365 × 5  ≈ 91 TB  (×3 replicas ≈ 274 TB)\nHot cache = 20% of 1 day reads kept hot; size the Redis tier to it.' },
          { p: 'The reads/s figure (116k) instantly tells you a single Postgres cannot serve reads directly — you need a cache in front, which is exactly what the Architecture Canvas evaluator rewards.' },
        ]},
        { h: 'Common mistakes', body: [
          { ul: [
            'Forgetting replication factor in storage (off by 3×) or peak factor in traffic (off by 2–5×).',
            'Confusing bits and bytes in bandwidth, or MB and MiB — state units explicitly.',
            'Quoting false precision ("1,163.4 writes/s") from inputs that were themselves guesses.',
          ]},
        ]},
        { h: 'Assessment rubric', body: [
          { ul: [
            'States every assumption before computing, with units.',
            'Carries replication and peak factors through to the final figure.',
            'Draws at least one architectural conclusion from the numbers (e.g. "reads need a cache tier").',
          ]},
        ]},
      ],
    },
    { key: 'qps', title: 'QPS, peak traffic & read/write ratios', summary: 'Average vs peak, and why the ratio changes the whole design.', minutes: 9, status: 'outline', prereqs: ['back-of-envelope'] },
    { key: 'cost', title: 'Cost estimation & the egress trap', summary: 'Where the cloud bill actually comes from, and designing it down.', minutes: 11, status: 'outline', prereqs: ['back-of-envelope'] },
  ],

  architecture: [
    {
      key: 'caching',
      title: 'Caching strategies & invalidation',
      summary: 'Cache-aside vs write-through, TTLs, stampedes and the two hard problems.',
      minutes: 15, status: 'ready', prereqs: ['back-of-envelope'],
      sections: [
        { h: 'Why cache at all', body: [
          { p: 'A cache trades memory and a consistency risk for latency and offloaded read traffic. From the capacity math, a read:write ratio above ~10:1 usually makes a cache the single highest-leverage component you can add: it cuts p99 latency and removes the majority of load from the database in one move.' },
        ]},
        { h: 'The four patterns', body: [
          { ul: [
            '**Cache-aside (lazy):** app checks cache, on miss reads the DB and populates the cache. Simple, resilient to cache loss, but the first request after a miss is slow and stale data can linger until TTL. The default.',
            '**Read-through:** the cache library owns the DB read on miss. Same behaviour as cache-aside, less app code, more coupling.',
            '**Write-through:** writes go to cache and DB synchronously. Cache is always fresh; writes are slower. Good when reads immediately follow writes.',
            '**Write-back (write-behind):** writes hit cache, flush to DB asynchronously. Fast writes, but a cache failure can lose data — only for tolerant workloads.',
          ]},
        ]},
        { h: 'The two hard problems', body: [
          { p: 'Phil Karlton: "There are only two hard things in computer science: cache invalidation and naming things." Invalidation is hard because the cache and the source of truth drift. Your tools:' },
          { ul: [
            '**TTL** — expire entries after N seconds. Bounds staleness without tracking writes; the simplest safe default.',
            '**Write-invalidate** — delete the key on write so the next read repopulates. Precise, but needs every writer to remember.',
            '**Versioned keys** — embed a version/etag in the key so a bump atomically invalidates. No delete race.',
          ]},
          { warn: 'Cache stampede / thundering herd: when a hot key expires, thousands of requests miss simultaneously and hammer the DB. Defend with request coalescing (single-flight), a probabilistic early refresh, or a short lock on repopulation.' },
        ]},
        { h: 'Common mistakes', body: [
          { ul: [
            'Caching without a staleness budget — not deciding how wrong the data may be.',
            'No stampede protection on hot keys, turning an expiry into an outage.',
            'Caching user-specific data under a shared key — a correctness and privacy bug, not just a performance one.',
          ]},
        ]},
        { h: 'Assessment rubric', body: [
          { ul: [
            'Picks a pattern and justifies it from the read/write ratio and freshness need.',
            'States a concrete invalidation strategy and staleness budget.',
            'Names and mitigates the stampede risk for hot keys.',
          ]},
        ]},
      ],
    },
    { key: 'sharding', title: 'Replication, sharding & partitioning', summary: 'Range vs hash vs consistent hashing, and the hot-partition trap.', minutes: 16, status: 'outline', prereqs: ['caching'] },
    { key: 'queues', title: 'Message queues & event-driven architecture', summary: 'Decoupling, backpressure and delivery guarantees.', minutes: 13, status: 'outline', prereqs: ['caching'] },
    { key: 'gateway', title: 'API gateways & load balancing', summary: 'L4 vs L7, health checks and where cross-cutting concerns live.', minutes: 10, status: 'outline', prereqs: [] },
  ],

  distributed: [
    { key: 'idempotency', title: 'Idempotency, retries & exactly-once', summary: 'Why exactly-once is a lie and idempotency keys are the truth.', minutes: 14, status: 'outline', prereqs: ['cap'] },
    { key: 'consensus', title: 'Consensus & leader election', summary: 'Raft at a design level: quorums, terms and split-brain.', minutes: 15, status: 'outline', prereqs: ['cap'] },
    { key: 'sagas', title: 'Sagas & distributed transactions', summary: 'Orchestration vs choreography and compensating actions.', minutes: 13, status: 'outline', prereqs: ['idempotency'] },
    { key: 'backpressure', title: 'Circuit breakers & backpressure', summary: 'Failing fast and shedding load before the cascade.', minutes: 11, status: 'outline', prereqs: [] },
  ],

  reliability: [
    { key: 'slos', title: 'SLIs, SLOs, SLAs & error budgets', summary: 'Turning reliability into a number teams can spend.', minutes: 12, status: 'outline', prereqs: ['availability'] },
    { key: 'degradation', title: 'Graceful degradation & fallbacks', summary: 'Designing the system that is still useful at 50% capacity.', minutes: 10, status: 'outline', prereqs: [] },
    { key: 'multiregion', title: 'Multi-region & disaster recovery', summary: 'RTO/RPO, active-active vs active-passive, failover.', minutes: 14, status: 'outline', prereqs: ['slos'] },
    { key: 'observability', title: 'Observability: metrics, logs, traces', summary: 'The three pillars and what each one is actually for.', minutes: 11, status: 'outline', prereqs: [] },
  ],

  advanced: [
    { key: 'multitenancy', title: 'Multi-tenancy & isolation', summary: 'Pool vs silo vs bridge, and the noisy-neighbour problem.', minutes: 13, status: 'outline', prereqs: [] },
    { key: 'hotpartition', title: 'Hot partitions & high-cardinality keys', summary: 'Spotting and fixing skew before it melts a shard.', minutes: 12, status: 'outline', prereqs: ['sharding'] },
    { key: 'migrations', title: 'Zero-downtime migrations', summary: 'Expand/contract, dual-writes and backfills without an outage.', minutes: 15, status: 'outline', prereqs: [] },
  ],
}

// Flagship interactive challenge surfaced on the HLD Studio home.
export const FLAGSHIP = {
  id: 'url-shortener',
  title: 'Design a URL shortener',
  target: '50,000 requests / second',
  blurb: 'Lay out the architecture on a real canvas and have it graded against throughput, p99 latency and single-node failure by a deterministic model.',
}

export const topicCount = () =>
  Object.values(TOPICS).reduce((n, list) => n + list.length, 0)
export const readyCount = () =>
  Object.values(TOPICS).reduce((n, list) => n + list.filter(t => t.status === 'ready').length, 0)
export const findTopic = (sectionKey, topicKey) =>
  (TOPICS[sectionKey] || []).find(t => t.key === topicKey) || null
