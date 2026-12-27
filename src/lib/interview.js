/* MNC interview question bank — LLD & HLD design questions with full solutions.
 *
 * Content is author-controlled (never user input). Plain data so it can also be
 * imported by Node at build time (scripts/seo-routes.mjs) to generate the
 * sitemap and prerendered SEO snapshots.
 *
 * Block types understood by the reader (src/pages/interview/InterviewQuestion.jsx):
 *   { p } paragraph   { ul:[] } bullets   { num:[] } numbered steps   { h3 }
 *   { callout } note   { warn } caution    { bad, good } contrast
 *   { code, lang }     single code sketch
 *   { table: { cols:[], rows:[[]] } }
 */

export const KINDS = [
  { key: 'lld', title: 'LLD — Low-Level Design', blurb: 'Object-oriented design questions: model the classes, relationships and APIs. Graded on abstractions, SOLID, patterns and extensibility.' },
  { key: 'hld', title: 'HLD — System Design', blurb: 'Large-scale system design: requirements, back-of-envelope scale, APIs, data model, architecture and the deep-dives that separate a pass from a strong hire.' },
]

const DIFF = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

// ─────────────────────────────────────────────────────────────────────────────
// LLD
// ─────────────────────────────────────────────────────────────────────────────

const PARKING_LOT = {
  kind: 'lld', slug: 'parking-lot', title: 'Design a Parking Lot',
  companies: ['Amazon', 'Google', 'Microsoft'], difficulty: 'medium', minutes: 18, status: 'ready',
  summary: 'Model a multi-level parking lot that assigns spots by vehicle size, tracks occupancy and computes fees.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { p: 'Interviewers reward you for scoping before coding. State your assumptions out loud:' },
      { ul: [
        'Multiple **levels**, each with many **spots**; spots come in sizes (motorcycle, compact, large).',
        'A vehicle takes the smallest spot it fits in; a larger vehicle may occupy a larger spot only.',
        'On entry issue a **ticket**; on exit compute the **fee** from the duration.',
        'Support multiple entry/exit gates and show **real-time availability** per level.',
      ]},
      { callout: 'Out of scope for a 45-min round unless asked: payments integration, reservations, number-plate OCR. Name them as extensions.' },
    ]},
    { h: 'Identify the core entities', body: [
      { p: 'Nouns in the problem become classes; verbs become methods. The key types:' },
      { ul: [
        '`ParkingLot` — the facade/singleton that owns levels and coordinates park/unpark.',
        '`Level` — holds `ParkingSpot`s and knows its free counts per size.',
        '`ParkingSpot` — one bay with a `SpotSize` and the `Vehicle` currently in it.',
        '`Vehicle` (abstract) → `Motorcycle`, `Car`, `Truck`, each with a `SpotSize` it needs.',
        '`Ticket` — issued on entry: spot, entry time. `FeeStrategy` — pluggable pricing.',
      ]},
    ]},
    { h: 'Design decisions & patterns', body: [
      { ul: [
        '**Strategy** for pricing (`FeeStrategy`): flat, hourly, or tiered — swap without touching the lot.',
        '**Dependency inversion**: `ParkingLot` depends on `SpotAssignmentStrategy` (nearest-first, size-fit) so allocation policy is swappable.',
        '**Encapsulation**: spot occupancy state changes only through `Spot.assign()/release()`; never set a field from outside.',
        '**Concurrency**: assigning a spot must be atomic across gates — guard the free-spot structures with a lock or use an atomic counter + concurrent queue of free spots per size.',
      ]},
      { warn: 'A very common mistake: one giant `ParkingLot.park()` with nested if/else on vehicle type. Push "which spot fits me" onto the `Vehicle`/`SpotSize` and keep the lot orchestration thin.' },
    ]},
    { h: 'Core class sketch', body: [
      { code: `enum SpotSize { MOTORCYCLE, COMPACT, LARGE }

abstract class Vehicle {
    abstract SpotSize requiredSize();
}
class Car extends Vehicle { SpotSize requiredSize() { return SpotSize.COMPACT; } }

class ParkingSpot {
    final String id; final SpotSize size;
    private Vehicle vehicle;           // null when free — encapsulated
    boolean isFree() { return vehicle == null; }
    boolean fits(Vehicle v) { return isFree() && size.ordinal() >= v.requiredSize().ordinal(); }
    void assign(Vehicle v) { this.vehicle = v; }
    void release() { this.vehicle = null; }
}

class ParkingLot {
    private final List<Level> levels;
    private final FeeStrategy feeStrategy;      // injected (Strategy + DIP)

    synchronized Ticket park(Vehicle v) {
        for (Level level : levels) {
            ParkingSpot spot = level.findSpot(v);     // size-fit allocation
            if (spot != null) { spot.assign(v); return new Ticket(spot, Instant.now()); }
        }
        throw new LotFullException();
    }

    double unpark(Ticket t) {
        t.spot().release();
        return feeStrategy.price(t.entryTime(), Instant.now());
    }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*How do you handle concurrent entries at two gates?* → per-size concurrent free-spot queues; `poll()` is atomic, no global lock.',
        '*Different rates by spot size / peak hours?* → it is just another `FeeStrategy`.',
        '*Find my car / spot a free spot fast?* → maintain counters per level per size, updated on assign/release; O(1) availability.',
        '*Reservations?* → add a `Reservation` holding a spot with a TTL; allocation skips reserved spots.',
      ]},
    ]},
  ],
}

const ELEVATOR = {
  kind: 'lld', slug: 'elevator-system', title: 'Design an Elevator System',
  companies: ['Uber', 'Amazon', 'Google'], difficulty: 'hard', minutes: 20, status: 'ready',
  summary: 'Model a bank of elevators with a scheduler that dispatches cars to requests efficiently.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'A building with N floors and M elevator cars.',
        'Two request types: **external** (hall call: floor + direction) and **internal** (car call: a destination inside a car).',
        'A **dispatcher** decides which car serves a hall call.',
        'Each car moves in a direction, stops to board/alight, opens/closes doors.',
      ]},
    ]},
    { h: 'Core entities', body: [
      { ul: [
        '`ElevatorSystem` — owns cars and the `Dispatcher`; entry point for hall calls.',
        '`ElevatorCar` — current floor, `Direction`, door `State`, and a set of target floors (two sorted structures: up-targets, down-targets).',
        '`Dispatcher` (Strategy) — picks a car for a hall call (e.g. nearest car moving the right way).',
        '`Request` — `HallRequest(floor, direction)` or `CarRequest(floor)`.',
      ]},
    ]},
    { h: 'The scheduling logic', body: [
      { p: 'The classic algorithm is **SCAN / elevator algorithm**: a car keeps moving in its current direction, servicing all targets in that direction in sorted order, then reverses. This avoids starvation and minimises direction changes.' },
      { num: [
        'A hall call arrives at the `ElevatorSystem`.',
        '`Dispatcher.selectCar()` scores each car: prefer a car already moving toward the floor in the same direction and closest; otherwise an idle car.',
        'The chosen car inserts the floor into its up- or down-target set.',
        'On each tick the car moves one floor toward the nearest target in its current direction; on arrival it stops, toggles the door, and removes the target.',
        'When no targets remain in the current direction, it reverses; if none at all, it goes idle.',
      ]},
      { callout: 'Model the car as a small **state machine** (MOVING_UP, MOVING_DOWN, DOORS_OPEN, IDLE). This keeps transitions explicit and testable — the State pattern earns its keep here.' },
    ]},
    { h: 'Core class sketch', body: [
      { code: `enum Direction { UP, DOWN, IDLE }

class ElevatorCar {
    int floor = 0;
    Direction dir = Direction.IDLE;
    final TreeSet<Integer> up = new TreeSet<>();            // targets above, ascending
    final TreeSet<Integer> down = new TreeSet<>(Collections.reverseOrder());

    void addTarget(int f) { (f > floor ? up : down).add(f); if (dir == Direction.IDLE) reorient(); }

    void step() {
        TreeSet<Integer> active = dir == Direction.UP ? up : down;
        if (active.isEmpty()) { reverseOrIdle(); return; }
        int next = active.first();
        floor += Integer.signum(next - floor);             // move one floor
        if (floor == next) { active.remove(next); openDoors(); }
    }
}

class Dispatcher {                                          // Strategy
    ElevatorCar select(List<ElevatorCar> cars, HallRequest r) {
        return cars.stream()
            .min(Comparator.comparingInt(c -> cost(c, r)))  // nearest suitable car
            .orElseThrow();
    }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*How do you avoid starvation?* → SCAN services every floor in a sweep; add aging if you use a priority score.',
        '*Optimise for wait time vs energy?* → that is just a different `Dispatcher` cost function.',
        '*Express elevators / floor zoning?* → restrict a car’s serviceable floor set.',
        '*Concurrency?* → requests enqueue to a thread-safe queue; one control loop per car mutates that car’s state.',
      ]},
    ]},
  ],
}

const LRU_CACHE = {
  kind: 'lld', slug: 'lru-cache', title: 'Design an LRU Cache',
  companies: ['Google', 'Meta', 'Amazon', 'Microsoft'], difficulty: 'medium', minutes: 14, status: 'ready',
  summary: 'A fixed-capacity cache with O(1) get and put that evicts the least-recently-used entry.',
  sections: [
    { h: 'The requirement', body: [
      { p: 'Build a cache with a fixed `capacity`. `get(key)` returns the value (and marks it most-recently-used); `put(key, value)` inserts/updates and, if over capacity, **evicts the least-recently-used** entry. Both must be **O(1)**.' },
    ]},
    { h: 'The key insight', body: [
      { p: 'You need two things at once: O(1) lookup by key, and O(1) "move to most-recent" / "find least-recent". No single structure gives both, so combine two:' },
      { ul: [
        'A **hash map** `key → node` for O(1) lookup.',
        'A **doubly linked list** ordered by recency: head = most-recently-used, tail = least. Moving a node or dropping the tail is O(1) because each node has prev/next pointers.',
      ]},
      { callout: 'This "hash map + doubly linked list" combination is the canonical answer. Many languages ship it: Java `LinkedHashMap(accessOrder=true)`, Python `collections.OrderedDict`. Interviewers usually want the hand-rolled version to prove you understand it.' },
    ]},
    { h: 'Implementation (hand-rolled)', body: [
      { code: `class LRUCache {
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // sentinels

    LRUCache(int capacity) { this.capacity = capacity; head.next = tail; tail.prev = head; }

    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        moveToFront(n);                      // mark most-recently-used
        return n.val;
    }

    void put(int key, int val) {
        Node n = map.get(key);
        if (n != null) { n.val = val; moveToFront(n); return; }
        if (map.size() == capacity) { Node lru = tail.prev; remove(lru); map.remove(lru.key); }
        Node fresh = new Node(key, val);
        map.put(key, fresh); addFront(fresh);
    }

    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
    private void moveToFront(Node n) { remove(n); addFront(n); }

    static class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
}`, lang: 'java' },
      { code: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.store = OrderedDict()

    def get(self, key):
        if key not in self.store:
            return -1
        self.store.move_to_end(key)          # mark most-recently-used
        return self.store[key]

    def put(self, key, value):
        if key in self.store:
            self.store.move_to_end(key)
        self.store[key] = value
        if len(self.store) > self.capacity:
            self.store.popitem(last=False)   # evict least-recently-used`, lang: 'python' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Make it thread-safe* → guard with a lock, or shard by key hash to reduce contention.',
        '*Add TTL expiry* → store an expiry timestamp per node; treat expired as a miss and lazily evict.',
        '*LFU instead of LRU* → frequency buckets, each an LRU list; evict from the lowest-frequency bucket.',
        '*Distributed cache* → this is the per-node structure behind Redis/Memcached; see the HLD question on distributed caching.',
      ]},
    ]},
  ],
}

const SPLITWISE = {
  kind: 'lld', slug: 'splitwise', title: 'Design Splitwise',
  companies: ['Amazon', 'Microsoft', 'Uber'], difficulty: 'medium', minutes: 18, status: 'ready',
  summary: 'Model expense sharing among groups with equal/exact/percent splits and a simplified settle-up.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'Users belong to **groups**; an **expense** is paid by one member and split among several.',
        'Split types: **equal**, **exact** amounts, **percentage**.',
        'Maintain a **balance sheet**: who owes whom how much.',
        '`settleUp` and a **simplify debts** feature to minimise the number of transactions.',
      ]},
    ]},
    { h: 'Core entities', body: [
      { ul: [
        '`User`, `Group`.',
        '`Expense` — payer, total amount, list of `Split`.',
        '`Split` (abstract) → `EqualSplit`, `ExactSplit`, `PercentSplit` — each validates and resolves to a per-user owed amount.',
        '`BalanceSheet` — `Map<(from,to), amount>`; the single source of truth, updated transactionally per expense.',
        '`ExpenseManager` — facade: `addExpense(...)`, `showBalances(user)`, `settleUp(a, b)`.',
      ]},
      { callout: 'Splits are a textbook **Strategy / polymorphism** use: `split.amountFor(user)` replaces a switch on split type. Validation (percentages sum to 100, exacts sum to total) lives in each subclass.' },
    ]},
    { h: 'Balance representation', body: [
      { p: 'Keep balances as directed pairwise debts. When Alice pays 90 split equally among Alice, Bob, Carol, each owes 30; Bob→Alice += 30, Carol→Alice += 30. Netting: if Bob→Alice is 30 and Alice→Bob is 10, collapse to Bob→Alice 20.' },
      { code: `abstract class Split {
    final User user;
    double amount;                       // resolved owed amount
    Split(User user) { this.user = user; }
}
class EqualSplit  extends Split { EqualSplit(User u){ super(u);} }
class ExactSplit  extends Split { ExactSplit(User u,double a){ super(u); amount=a; } }
class PercentSplit extends Split { final double pct; PercentSplit(User u,double p){ super(u); pct=p; } }

class ExpenseManager {
    // balances[a][b] = how much a owes b
    private final Map<User, Map<User, Double>> balances = new HashMap<>();

    void addExpense(User payer, double total, List<Split> splits) {
        validate(total, splits);                      // percents=100, exacts=total
        for (Split s : splits) {
            if (s.user.equals(payer)) continue;
            double owed = resolve(s, total);
            adjust(s.user, payer, owed);              // s.user owes payer
        }
    }
}`, lang: 'java' },
    ]},
    { h: 'Simplify debts (follow-up)', body: [
      { p: 'Compute each user’s **net balance** (sum of what they are owed minus what they owe). Then greedily match the biggest creditor with the biggest debtor until all nets are zero. This produces at most N−1 transactions instead of up to N².' },
      { num: [
        'net[u] = Σ owed_to_u − Σ owed_by_u for every user.',
        'Push positive nets (creditors) and negative nets (debtors) into two heaps.',
        'Repeatedly settle min(|creditor|, |debtor|) between the top of each heap; reinsert any remainder.',
      ]},
    ]},
  ],
}

const VENDING_MACHINE = {
  kind: 'lld', slug: 'vending-machine', title: 'Design a Vending Machine',
  companies: ['Amazon', 'Adobe', 'PayPal'], difficulty: 'medium', minutes: 15, status: 'ready',
  summary: 'A vending machine modelled as a state machine: idle → selecting → collecting money → dispensing.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'Hold **products** in slots, each with a price and stock count.',
        'Accept **coins/notes**, allow a selection, dispense the product and return change.',
        'Handle: insufficient money, out of stock, cancel/refund.',
      ]},
    ]},
    { h: 'Why the State pattern', body: [
      { p: 'A vending machine is the canonical **State pattern** interview. The same action (e.g. `insertMoney`) behaves differently depending on the machine’s current state, and illegal actions must be rejected cleanly. Encoding that as a big `switch (state)` in every method gets unmaintainable fast.' },
      { bad: 'if (state == IDLE) {...} else if (state == HAS_MONEY) {...} // repeated in every method', good: 'currentState.insertMoney(m);  // each state object knows the legal transitions' },
    ]},
    { h: 'States & transitions', body: [
      { ul: [
        '`IdleState` — waiting; `selectProduct()` → `SelectingState`.',
        '`SelectingState` — product chosen; `insertMoney()` accumulates → when ≥ price → `DispensingState`.',
        '`DispensingState` — releases product, returns change, decrements stock → back to `IdleState`.',
        'Any state: `cancel()` refunds inserted money and returns to `IdleState`.',
      ]},
      { code: `interface State {
    void selectProduct(VendingMachine m, String code);
    void insertMoney(VendingMachine m, int amount);
    void dispense(VendingMachine m);
    void cancel(VendingMachine m);
}

class IdleState implements State {
    public void selectProduct(VendingMachine m, String code) {
        m.setSelected(code);
        m.setState(new SelectingState());         // transition
    }
    public void insertMoney(VendingMachine m, int a) { throw new IllegalStateException("select a product first"); }
    public void dispense(VendingMachine m) { throw new IllegalStateException("nothing selected"); }
    public void cancel(VendingMachine m) { /* no-op */ }
}

class VendingMachine {
    private State state = new IdleState();
    private String selected; private int balance;
    void setState(State s) { this.state = s; }
    // delegate all actions to the current state
    void insertMoney(int a) { state.insertMoney(this, a); }
    void selectProduct(String c) { state.selectProduct(this, c); }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Change-making* → greedy from largest denomination; fail the purchase if exact change cannot be made.',
        '*Concurrency (two buyers)* → lock per slot, or make stock decrement atomic (compare-and-set).',
        '*Admin refill / audit* → an `AdminState` reachable with a key; logs every transaction.',
      ]},
    ]},
  ],
}

// ─────────────────────────────────────────────────────────────────────────────
// HLD
// ─────────────────────────────────────────────────────────────────────────────

const URL_SHORTENER = {
  kind: 'hld', slug: 'url-shortener', title: 'Design a URL Shortener (TinyURL / bit.ly)',
  companies: ['Amazon', 'Microsoft', 'Google'], difficulty: 'medium', minutes: 22, status: 'ready',
  summary: 'Turn long URLs into short keys with low-latency redirects at read-heavy scale.',
  sections: [
    { h: 'Requirements', body: [
      { h3: 'Functional' },
      { ul: [
        'Create a short URL from a long URL; optional custom alias and expiry.',
        'Redirect a short URL to the original (HTTP 301/302).',
        'Basic analytics (click counts) — often a follow-up.',
      ]},
      { h3: 'Non-functional' },
      { ul: [
        'Highly available; redirects must be **low latency**.',
        '**Read-heavy**: reads ≫ writes (≈ 100:1). Short keys must not be guessable in sequence if that matters.',
      ]},
    ]},
    { h: 'Back-of-the-envelope', body: [
      { table: { cols: ['Quantity', 'Estimate'], rows: [
        ['New URLs / month', '500M'],
        ['Writes / sec', '≈ 200'],
        ['Reads / sec (100:1)', '≈ 20,000'],
        ['Storage (5 yrs, ~500 B/record)', '500M × 60 mo × 500 B ≈ 15 TB'],
        ['Key length (base62)', '7 chars → 62⁷ ≈ 3.5 trillion keys'],
      ]}},
      { p: 'The read volume says: cache aggressively and keep the redirect path dead simple (a single key lookup).' },
    ]},
    { h: 'Key generation — the crux', body: [
      { p: 'Three common approaches, each a valid answer if you state the trade-off:' },
      { ul: [
        '**Hash (MD5/SHA) + take first 7 base62 chars** — simple, but collisions need a retry loop and the same long URL maps to the same key (sometimes undesirable).',
        '**Counter + base62 encode** — a globally unique auto-increment ID encoded to base62. No collisions. Use a distributed counter (e.g. a range-allocating service / ZooKeeper, or Twitter Snowflake-style IDs) so you don’t bottleneck on one DB sequence.',
        '**Pre-generated key pool (KGS)** — a Key Generation Service makes random unique 7-char keys offline and hands them out; the redirect path never computes anything. Scales reads well.',
      ]},
      { callout: 'Recommended: a Key Generation Service (KGS) that pre-fills a table of unused keys, with two sets (used/unused) and keys handed out in batches to app servers. It removes collision checks from the hot path.' },
    ]},
    { h: 'API', body: [
      { code: `POST /api/v1/shorten
  { "longUrl": "https://...", "alias"?: "...", "expiresAt"?: "..." }
  -> 201 { "shortUrl": "https://lum.in/aZ3kR9" }

GET /{key}
  -> 302 Location: <longUrl>     (cache hit on the hot path)`, lang: 'http' },
    ]},
    { h: 'Data model & storage', body: [
      { p: 'The access pattern is a pure key-value lookup by short key, so a **NoSQL store (DynamoDB / Cassandra)** partitioned on the key fits and scales horizontally. A relational DB also works at this size.' },
      { table: { cols: ['Field', 'Type', 'Note'], rows: [
        ['short_key', 'string (PK)', 'the 7-char base62 key'],
        ['long_url', 'string', 'destination'],
        ['created_at / expires_at', 'timestamp', 'TTL-based cleanup'],
        ['owner_id', 'string', 'optional, for user dashboards'],
      ]}},
    ]},
    { h: 'Architecture & the read path', body: [
      { num: [
        'Client → **CDN / load balancer** → stateless app servers.',
        'Redirect: app server checks **cache (Redis)** for the key → on hit, 302 immediately.',
        'On miss, read from the KV store, populate cache (LRU), then 302.',
        'Create: app server pulls a key from the **KGS**, writes the mapping to the KV store (+ cache).',
      ]},
      { p: 'Cache hit ratio is high because a small fraction of links drive most traffic (Zipfian). Shard the KV store by key hash. Add read replicas if you use SQL.' },
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*301 vs 302?* 301 (permanent) is cached by browsers → fewer hits but no per-click analytics; 302 (temporary) lets you count every click. Pick based on whether analytics matter.',
        '*Analytics at scale* → don’t write synchronously on the redirect path; emit a click event to **Kafka**, aggregate asynchronously.',
        '*Expiry / cleanup* → TTL in the store plus a lazy "expired → 404" check; a batch job reclaims keys.',
        '*Abuse / malicious URLs* → safe-browsing checks at creation, rate limiting per user/IP.',
      ]},
    ]},
  ],
}

const NEWS_FEED = {
  kind: 'hld', slug: 'news-feed', title: 'Design a News Feed (Twitter / Facebook)',
  companies: ['Meta', 'Twitter', 'LinkedIn'], difficulty: 'hard', minutes: 26, status: 'ready',
  summary: 'Generate each user’s timeline of recent posts from people they follow, at very large scale.',
  sections: [
    { h: 'Requirements', body: [
      { h3: 'Functional' },
      { ul: [
        'Users post; users follow others.',
        'A user’s feed shows recent posts from followees, newest first (then ranked).',
        'Feed must load fast and feel fresh.',
      ]},
      { h3: 'Non-functional' },
      { ul: [
        'Read-heavy; feed latency must be low (tens of ms to assemble from cache).',
        'Highly available; eventual consistency of the feed is acceptable.',
      ]},
    ]},
    { h: 'The central tension: fan-out', body: [
      { p: 'The whole question turns on **when** you do the work of assembling a feed:' },
      { ul: [
        '**Fan-out on write (push)** — when a user posts, push the post id into every follower’s precomputed feed (a Redis list per user). Reads are then trivial (read your list). Great read latency, but a celebrity with 100M followers triggers 100M writes per post — the "hot key" / thundering-herd problem.',
        '**Fan-out on read (pull)** — store posts per author; at read time, fetch recent posts from everyone you follow and merge. No write amplification, but reads are expensive and slow for users who follow many accounts.',
      ]},
      { callout: 'The accepted answer is a **hybrid**: push for ordinary users, pull for celebrities. A normal user’s feed is their precomputed list merged, at read time, with the latest posts of the few high-fan-out accounts they follow.' },
    ]},
    { h: 'Back-of-the-envelope', body: [
      { table: { cols: ['Quantity', 'Estimate'], rows: [
        ['DAU', '200M'],
        ['Posts / day', '100M → ~1,200 writes/sec (avg)'],
        ['Feed reads / day', '~2B → tens of thousands/sec'],
        ['Avg fan-out (followers)', 'a few hundred; celebrities: tens of millions'],
      ]}},
    ]},
    { h: 'Architecture', body: [
      { num: [
        'Post service writes the post to a **post store** (sharded by post id) and emits an event.',
        'A **fan-out service** consumes the event: for non-celebrity authors it appends the post id to each follower’s feed list in a **feed cache (Redis)**.',
        'Feed service on read: returns the user’s cached feed id list, **merges** in recent posts from any celebrities they follow, hydrates post ids → post objects (from cache/store), applies ranking, returns a page.',
        'A **graph service** stores the follow relationships (who follows whom), sharded by user.',
      ]},
    ]},
    { h: 'Data model', body: [
      { table: { cols: ['Store', 'Keyed by', 'Holds'], rows: [
        ['Post store (NoSQL)', 'post_id', 'author, text, media refs, created_at'],
        ['Follow graph', 'user_id', 'followers / followees (adjacency)'],
        ['Feed cache (Redis)', 'user_id', 'ordered list of recent post_ids (capped, e.g. 800)'],
        ['Media', 'object store + CDN', 'images / video'],
      ]}},
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Ranking (not just chronological)* → a scoring service (engagement, recency, affinity) ranks the candidate set before returning.',
        '*Keeping feeds bounded* → cap each cached feed list; older entries fall off and are recomputed via pull if needed.',
        '*New follow / unfollow* → backfill or lazily merge; you don’t rebuild instantly.',
        '*Media* → store in object storage (S3), serve via CDN; the feed carries references only.',
        '*Consistency* → feeds are eventually consistent; a post may take seconds to appear in all feeds — acceptable.',
      ]},
    ]},
  ],
}

const CHAT_SYSTEM = {
  kind: 'hld', slug: 'chat-system', title: 'Design a Chat System (WhatsApp / Messenger)',
  companies: ['Meta', 'Amazon', 'Microsoft'], difficulty: 'hard', minutes: 26, status: 'ready',
  summary: 'Real-time 1:1 and group messaging with delivery/read receipts, presence and offline delivery.',
  sections: [
    { h: 'Requirements', body: [
      { h3: 'Functional' },
      { ul: [
        '1:1 and group messaging, delivered in near real time.',
        'Delivery + read receipts; online/last-seen **presence**.',
        'Offline users receive messages when they reconnect; message history is persisted.',
      ]},
      { h3: 'Non-functional' },
      { ul: ['Low latency, high availability, ordered delivery within a conversation.'] },
    ]},
    { h: 'Connection model', body: [
      { p: 'HTTP request/response can’t push a message to a recipient. Use a **persistent connection** — **WebSocket** (or long-poll fallback) between each client and a stateful **chat/gateway server**. A client holds one connection; the server tracks which user is on which gateway.' },
      { callout: 'Key realisation: chat servers are **stateful** (they hold live socket connections). You need a mapping of `user_id → gateway server` so a message for Bob can be routed to the exact server Bob is connected to. Keep that in a fast store (Redis) updated on connect/disconnect.' },
    ]},
    { h: 'Message flow (1:1)', body: [
      { num: [
        'Alice’s client sends a message over its WebSocket to gateway G1.',
        'G1 persists the message (message store) and assigns a per-conversation sequence number for ordering.',
        'G1 looks up Bob’s gateway via the session registry (Redis). If Bob is online on G2, G1 forwards it (via a message queue / direct RPC) and G2 pushes it down Bob’s socket.',
        'If Bob is offline, the message stays in the store / his **inbox queue**; on reconnect he pulls undelivered messages.',
        'Receipts (delivered/read) are just small messages flowing back the same way.',
      ]},
    ]},
    { h: 'Data model & storage', body: [
      { p: 'Messages are write-heavy, append-only, and queried by conversation in time order — a natural fit for a **wide-column store (Cassandra / HBase)** partitioned by `conversation_id`, clustered by `(created_at / seq)`.' },
      { table: { cols: ['Store', 'Keyed by', 'Holds'], rows: [
        ['Message store (Cassandra)', 'conversation_id + seq', 'sender, body, timestamp, status'],
        ['Session registry (Redis)', 'user_id', 'current gateway server, presence'],
        ['Inbox / offline queue', 'user_id', 'undelivered message refs'],
        ['Group membership', 'group_id', 'member user_ids'],
      ]}},
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Groups* → fan-out the message to each member’s delivery path; for large groups treat like feed fan-out. Store once, deliver N times.',
        '*Presence at scale* → heartbeat over the socket; publish presence changes via pub/sub. Debounce "last seen" writes.',
        '*Ordering* → per-conversation sequence numbers; clients sort by seq, not wall-clock.',
        '*Delivery guarantees* → persist before ack; client resends unacked messages with an idempotency key to dedupe.',
        '*Scale connections* → millions of sockets → many gateway servers behind an L4 load balancer; a connection service tracks placement.',
        '*End-to-end encryption* → keys negotiated client-side (Signal protocol); servers route ciphertext only.',
      ]},
    ]},
  ],
}

const RATE_LIMITER = {
  kind: 'hld', slug: 'rate-limiter', title: 'Design a Distributed Rate Limiter',
  companies: ['Stripe', 'Amazon', 'Cloudflare'], difficulty: 'medium', minutes: 20, status: 'ready',
  summary: 'Throttle requests per client across a fleet of servers using a shared, consistent counter.',
  sections: [
    { h: 'Requirements', body: [
      { ul: [
        'Limit each client (API key / user / IP) to N requests per window.',
        'Work **across many app servers**, not just per process.',
        'Low latency and low overhead; fail open or closed by policy.',
        'Return clear signals: `429 Too Many Requests` + `Retry-After`.',
      ]},
    ]},
    { h: 'The algorithms', body: [
      { table: { cols: ['Algorithm', 'Idea', 'Trade-off'], rows: [
        ['Fixed window', 'count per clock window (e.g. per minute)', 'simple; allows 2× burst at window edges'],
        ['Sliding window log', 'store timestamps of each request', 'exact; memory-heavy'],
        ['Sliding window counter', 'weighted blend of current + previous window', 'good accuracy, cheap — common choice'],
        ['Token bucket', 'tokens refill at a rate; each request takes one', 'allows controlled bursts; the usual default'],
        ['Leaky bucket', 'queue drained at a fixed rate', 'smooths output rate'],
      ]}},
      { callout: '**Token bucket** is the common default (bursts + simple), with **sliding-window counter** when you need precise per-window fairness.' },
    ]},
    { h: 'Making it distributed', body: [
      { p: 'The counter/bucket must be **shared** so all app servers agree. Put it in a centralized fast store — **Redis** — keyed by client id. Use an **atomic** operation so concurrent servers don’t race:' },
      { code: `-- Token bucket as a single atomic Redis Lua script (no race between servers)
-- KEYS[1]=bucket key   ARGV: now, rate, capacity, requested
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or capacity
local ts     = tonumber(b[2]) or now
tokens = math.min(capacity, tokens + (now - ts) * rate)   -- refill
local allowed = tokens >= requested
if allowed then tokens = tokens - requested end
redis.call('HMSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('EXPIRE', KEYS[1], window)
return allowed and 1 or 0`, lang: 'lua' },
      { p: 'Running the whole read-modify-write as one Lua script (or `INCR`+`EXPIRE` for fixed window) keeps it atomic. Each app server calls Redis once per request.' },
    ]},
    { h: 'Architecture & trade-offs', body: [
      { ul: [
        'Place the limiter at the **API gateway / middleware** so it runs before business logic.',
        'For lowest latency, use a **local in-memory limiter per server** as a first tier, syncing allowances with Redis — approximate but avoids a Redis hop per request.',
        '**Fail open** (allow on Redis outage) for availability, or **fail closed** for protection — a deliberate policy choice.',
        'Return `429` with `Retry-After` and `X-RateLimit-Remaining` headers so clients back off correctly.',
      ]},
      { warn: 'A per-process counter is the classic wrong answer for a distributed system: with 10 servers each allowing N, the client actually gets 10×N. The shared store is the point of the question.' },
    ]},
  ],
}

const VIDEO_STREAMING = {
  kind: 'hld', slug: 'video-streaming', title: 'Design a Video Platform (YouTube / Netflix)',
  companies: ['Google', 'Netflix', 'Amazon'], difficulty: 'hard', minutes: 28, status: 'ready',
  summary: 'Upload, transcode, store and stream video to millions with adaptive bitrate and global reach.',
  sections: [
    { h: 'Requirements', body: [
      { h3: 'Functional' },
      { ul: [
        'Upload a video; it becomes watchable after processing.',
        'Stream smoothly on any device/network (adaptive quality).',
        'Search, recommendations, view counts (often follow-ups).',
      ]},
      { h3: 'Non-functional' },
      { ul: [
        'Massive **read scale** and bandwidth; low startup latency and minimal buffering.',
        'Durable storage of the original; high availability of playback.',
      ]},
    ]},
    { h: 'Two separate problems', body: [
      { p: 'Split the system into the **ingestion/processing pipeline** (write path, throughput-oriented, asynchronous) and the **playback path** (read path, latency- and bandwidth-oriented). They scale independently.' },
    ]},
    { h: 'Upload & transcoding pipeline', body: [
      { num: [
        'Client uploads the raw file to **object storage (S3)** — often via a pre-signed URL and chunked/resumable upload.',
        'An event enqueues a **transcoding job** (message queue).',
        'A fleet of workers transcodes the video into multiple **resolutions/bitrates** (240p…4K) and segments it (HLS/DASH) into small chunks, generating a manifest.',
        'Transcoded renditions + manifest are written back to object storage; metadata (status → READY) is updated in the catalog DB.',
        'Thumbnails and a preview are generated in the same pipeline.',
      ]},
      { callout: '**Adaptive Bitrate Streaming (ABR)** is the core idea: the video is chopped into a few-second segments at several qualities (HLS/DASH). The player measures bandwidth and picks the best quality per segment — this is what prevents buffering.' },
    ]},
    { h: 'Playback path', body: [
      { num: [
        'Player fetches video **metadata + manifest** from the API (served from cache).',
        'The manifest points at segment URLs served from a **CDN** — this is non-negotiable: video bytes must be served from edge caches close to users, not your origin.',
        'The player streams segment by segment, stepping quality up/down with available bandwidth.',
      ]},
      { p: 'The CDN absorbs essentially all playback bandwidth; origin (object storage) is a cache-fill source. Netflix famously pushes popular content to ISP-embedded CDN appliances (Open Connect).' },
    ]},
    { h: 'Data model & storage', body: [
      { table: { cols: ['Store', 'Holds'], rows: [
        ['Object storage (S3) + CDN', 'raw uploads, transcoded segments, thumbnails'],
        ['Catalog DB (SQL/NoSQL)', 'video metadata, status, owner, visibility'],
        ['View counts / analytics', 'event stream (Kafka) → async aggregation'],
        ['Search index (Elasticsearch)', 'title/description/tags'],
      ]}},
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*View counts* → never increment a DB row per view; emit events to Kafka and aggregate; show approximate counts in real time.',
        '*Recommendations* → offline ML pipeline over watch history; serve precomputed candidates.',
        '*Cost* → storing many renditions is expensive; transcode lazily for the long tail, eagerly for popular/likely-popular uploads.',
        '*Resumable uploads* → chunk + checksum each part; retry only failed parts.',
        '*DRM / access control* → signed segment URLs with short TTL; license server for protected content.',
      ]},
    ]},
  ],
}

const BOOKMYSHOW = {
  kind: 'lld', slug: 'bookmyshow', title: 'Design BookMyShow (ticket booking)',
  companies: ['Amazon', 'Flipkart', 'BookMyShow'], difficulty: 'hard', minutes: 22, status: 'ready',
  summary: 'Browse shows and book seats with no double-booking — concurrency is the whole problem.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'Browse **movies → cinemas → shows** by city; a show is a movie on a screen at a time.',
        'Select one or more **seats** for a show and book them.',
        'The hard constraint: **no two users book the same seat** — even clicking at the same instant.',
        'Hold seats briefly while the user pays; release them if payment does not complete.',
      ]},
    ]},
    { h: 'Core entities', body: [
      { ul: [
        '`City`, `Cinema`, `Screen` (a hall with a fixed seat layout).',
        '`Show` — movie + screen + start time; owns the per-show seat state.',
        '`Seat` (row/number/type) and `ShowSeat` — the status of a seat **for one show**: `AVAILABLE → HELD → BOOKED`.',
        '`Booking` — user, show, seats, status; `Payment`; `SeatLock` (hold with a TTL).',
        '`BookingService` — orchestrates hold → pay → confirm.',
      ]},
      { callout: 'Key modelling point: seat status lives on **ShowSeat**, not Seat. Seat 12A exists once physically but has independent availability in every show.' },
    ]},
    { h: 'The crux: no double-booking', body: [
      { p: 'Two users pick seat 12A for the same show at the same moment. Exactly one must win. Three valid approaches — state the trade-off:' },
      { ul: [
        '**Pessimistic DB lock** — in one transaction, `SELECT … FOR UPDATE` the chosen `ShowSeat` rows, verify all AVAILABLE, set HELD, commit. The second transaction blocks, then sees HELD and fails. Simple and correct; locks held briefly.',
        '**Atomic compare-and-set** — `UPDATE show_seat SET status=HELD WHERE id IN (…) AND status=AVAILABLE`; if rows-updated ≠ requested, someone beat you — roll back. Lock-free and scales well.',
        '**Distributed lock (Redis)** — acquire a lock key per seat with a TTL; good across services but adds a dependency and failure modes.',
      ]},
      { warn: 'Never check-then-set in two steps without a lock or atomic update — that is the textbook race that double-books.' },
    ]},
    { h: 'Hold → pay → confirm', body: [
      { code: `class BookingService {
    // Phase 1: atomically hold the seats (CAS keeps it race-free).
    Booking hold(String showId, List<String> seatIds, User user) {
        int held = showSeatRepo.markHeldIfAvailable(showId, seatIds, user.id(),
                                                     Instant.now().plusSeconds(300));
        if (held != seatIds.size()) {           // someone grabbed one first
            showSeatRepo.releaseHeldBy(user.id(), showId, seatIds);
            throw new SeatsUnavailableException();
        }
        return bookingRepo.create(user, showId, seatIds, Status.PENDING);
    }

    // Phase 2: on successful payment, flip HELD -> BOOKED.
    void confirm(Booking b, Payment p) {
        if (!p.isSuccessful()) { release(b); throw new PaymentFailedException(); }
        showSeatRepo.markBooked(b.showId(), b.seatIds());
        b.setStatus(Status.CONFIRMED);
    }
}`, lang: 'java' },
      { p: 'A background job (or a TTL on the HELD rows) releases holds that never pay, returning those seats to AVAILABLE.' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Hold expiry* → store `held_until`; expired HELD seats are treated as AVAILABLE and swept by a job.',
        '*Payment failure / timeout* → release the hold, mark booking FAILED; idempotency key so retries don’t double-charge.',
        '*Dynamic / tiered pricing* → a `PricingStrategy` per seat type and show.',
        '*Waiting list for sold-out shows* → queue users and notify on release.',
      ]},
    ]},
  ],
}

const TIC_TAC_TOE = {
  kind: 'lld', slug: 'tic-tac-toe', title: 'Design Tic-Tac-Toe / a board game',
  companies: ['Amazon', 'Microsoft'], difficulty: 'easy', minutes: 12, status: 'ready',
  summary: 'A clean, extensible board-game engine with O(1) win detection — not a hard-coded 3×3.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'Two players alternate placing marks on an **N×N** board (default 3).',
        'Detect a **win** (a full row, column or diagonal) and a **draw** (board full, no win).',
        'Design it so the size and win rule can change without rewriting the engine.',
      ]},
    ]},
    { h: 'Core entities', body: [
      { ul: [
        '`Board` — N×N grid of `Cell`; `Piece`/`Symbol` (X, O) as an enum.',
        '`Player` — name + its symbol.',
        '`Game` — holds board, players, turn, `GameState` (IN_PROGRESS, WIN, DRAW); exposes `move(player, row, col)`.',
      ]},
    ]},
    { h: 'The one non-obvious trick: O(1) win check', body: [
      { p: 'Beginners re-scan the whole board after every move. Instead keep running **counters** per row, per column, and the two diagonals. On each move increment the mover’s count (+1 for X, −1 for O); if any counter’s magnitude hits N, that line is won. No full scan.' },
      { code: `class Game {
    final int n;
    final int[] rows, cols;      // signed counts: +1 per X, -1 per O
    int diag, anti;
    final Symbol[][] grid;

    GameState move(Player p, int r, int c) {
        if (grid[r][c] != null) throw new IllegalMoveException();
        grid[r][c] = p.symbol();
        int v = p.symbol() == Symbol.X ? 1 : -1;
        rows[r] += v; cols[c] += v;
        if (r == c) diag += v;
        if (r + c == n - 1) anti += v;
        if (Math.abs(rows[r]) == n || Math.abs(cols[c]) == n
            || Math.abs(diag) == n || Math.abs(anti) == n) return GameState.WIN;
        return (++moves == n * n) ? GameState.DRAW : GameState.IN_PROGRESS;
    }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Generalise to Connect-4 / Gomoku* → the win rule becomes a `WinStrategy` (k-in-a-row); the board/engine stay the same.',
        '*More than two players* → symbols become a list; counters become per-symbol.',
        '*Add an AI opponent* → a `Player` subtype that computes its move (minimax / alpha-beta).',
      ]},
    ]},
  ],
}

const SNAKE_LADDER = {
  kind: 'lld', slug: 'snake-and-ladder', title: 'Design Snake & Ladder',
  companies: ['Amazon', 'Walmart'], difficulty: 'easy', minutes: 12, status: 'ready',
  summary: 'Dice, a board of jumps, turn order and a clean game loop.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'A board of cells `1..100`; **snakes** (jump down) and **ladders** (jump up) are just position→position jumps.',
        'Players roll a `Dice`, move, and apply any jump they land on; first to the last cell wins.',
        'Support multiple players and a configurable board.',
      ]},
    ]},
    { h: 'Core entities', body: [
      { ul: [
        '`Board` — size + a `Map<Integer,Integer>` of jumps (snakes and ladders are the same abstraction: a start cell → an end cell).',
        '`Dice` — `roll()`; keep it an interface so you can inject a loaded/seeded dice for tests.',
        '`Player` — id + current position (a queue preserves turn order).',
        '`Game` — the loop: roll, advance, apply jump, check win.',
      ]},
      { callout: 'Snakes and ladders don’t need separate classes — both are a jump from one cell to another (ladder: end>start, snake: end<start). Modelling them as one map keeps the design small.' },
    ]},
    { h: 'The game loop', body: [
      { code: `class Game {
    final Board board; final Dice dice;
    final Deque<Player> turns;          // round-robin order

    Player play() {
        while (true) {
            Player p = turns.poll();
            int next = p.position() + dice.roll();
            if (next <= board.size()) {
                next = board.jumpFrom(next);        // apply snake/ladder if any
                p.setPosition(next);
                if (next == board.size()) return p; // winner
            }                                        // else: overshoot, stay put
            turns.offer(p);                          // back of the queue
        }
    }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*“Must land exactly on 100”* → if overshoot, don’t move (shown above) — a one-line rule change.',
        '*Multiple dice / roll-again on six* → inside `Dice` or the loop, no structural change.',
        '*Variable board* → jumps are data, injected at construction.',
      ]},
    ]},
  ],
}

const NOTIFICATION_SERVICE = {
  kind: 'lld', slug: 'notification-service', title: 'Design a Notification Service',
  companies: ['Uber', 'Amazon', 'Swiggy'], difficulty: 'medium', minutes: 16, status: 'ready',
  summary: 'Multi-channel (email/SMS/push) delivery with templates, user preferences and retries.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'Send a notification over one or more **channels**: email, SMS, push.',
        'Content comes from **templates** (placeholders filled per user).',
        'Respect **user preferences** (which channels, opt-outs, quiet hours).',
        'Sending is **asynchronous**, with **retries** on transient failure.',
      ]},
    ]},
    { h: 'Core entities & patterns', body: [
      { ul: [
        '`NotificationChannel` (interface) → `EmailChannel`, `SmsChannel`, `PushChannel` — **Strategy**: one `send()` contract, many implementations.',
        '`Template` + a renderer — **Template method** for building the message body.',
        '`UserPreferences` — channels the user allows.',
        '`NotificationService` — the facade: resolve channels from prefs, enqueue, hand to workers.',
        '`ChannelFactory` — picks the channel implementation for a channel type.',
        'A **retry decorator** wraps any channel to add backoff without touching its code.',
      ]},
    ]},
    { h: 'Flow: decouple accept from deliver', body: [
      { p: 'Accepting a notification and delivering it are separate concerns. The service validates, renders and **enqueues**; a pool of workers consumes the queue and delivers — so a slow SMS provider never blocks the caller.' },
      { code: `interface NotificationChannel { void send(Message m); }

// Retry via decoration — any channel gains backoff, none is modified (OCP).
class RetryingChannel implements NotificationChannel {
    private final NotificationChannel inner; private final int max;
    public void send(Message m) {
        for (int i = 1; ; i++) {
            try { inner.send(m); return; }
            catch (TransientException e) {
                if (i == max) throw e;
                sleep(backoff(i));
            }
        }
    }
}

class NotificationService {
    private final Map<ChannelType, NotificationChannel> channels;  // injected
    private final Queue queue;

    void notify(User u, String templateId, Map<String,Object> data) {
        Message base = templates.render(templateId, data);
        for (ChannelType t : u.preferences().enabledChannels())
            queue.enqueue(new Job(t, base.forUser(u)));            // async
    }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Idempotency / dedup* → a key per (user, event) so a retry or duplicate event sends once.',
        '*Rate limiting & quiet hours* → another decorator, or a check before enqueue.',
        '*Delivery status & webhooks* → persist per-job status; providers call back with delivered/bounced.',
        '*Priority* → separate queues (OTP ≫ marketing).',
        '*At scale* this becomes the HLD “notification system” — the classes here are one worker’s internals.',
      ]},
    ]},
  ],
}

const LOGGER = {
  kind: 'lld', slug: 'logger', title: 'Design a Logging Framework',
  companies: ['Amazon', 'Adobe', 'Oracle'], difficulty: 'medium', minutes: 14, status: 'ready',
  summary: 'Levels, pluggable appenders and formatters — the design behind log4j.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        'Log at **levels**: DEBUG < INFO < WARN < ERROR; a configurable **threshold** drops anything below it.',
        'Write to multiple **destinations** (console, file, network) at once.',
        'Pluggable **formatting**; thread-safe; extensible without editing the core.',
      ]},
    ]},
    { h: 'Core design', body: [
      { ul: [
        '`LogLevel` enum (ordered). `LogEvent` — level, message, timestamp, thread.',
        '`Appender` (interface) → `ConsoleAppender`, `FileAppender` — **Strategy**: each knows how to write an event.',
        '`Formatter` (interface) — turns a `LogEvent` into a string; injected into appenders.',
        '`Logger` — holds a threshold + a list of appenders; `log(level, msg)` filters, then fans out.',
        '`LoggerFactory` — **Singleton**-ish registry handing out configured loggers by name.',
      ]},
      { callout: 'Real log4j/SLF4J also uses a **Chain of Responsibility** up the logger hierarchy (child → parent) so config is inherited. For an interview, Strategy appenders + level filtering is the core they want.' },
    ]},
    { h: 'Implementation', body: [
      { code: `enum LogLevel { DEBUG, INFO, WARN, ERROR }   // natural order = severity

interface Formatter { String format(LogEvent e); }
interface Appender  { void append(LogEvent e); }

class ConsoleAppender implements Appender {
    private final Formatter fmt;
    ConsoleAppender(Formatter fmt) { this.fmt = fmt; }
    public synchronized void append(LogEvent e) { System.out.println(fmt.format(e)); }
}

class Logger {
    private final LogLevel threshold;
    private final List<Appender> appenders;      // injected — add/remove freely

    void log(LogLevel level, String msg) {
        if (level.ordinal() < threshold.ordinal()) return;   // filter cheaply
        LogEvent e = new LogEvent(level, msg, Instant.now(), Thread.currentThread().getName());
        for (Appender a : appenders) a.append(e);            // fan out
    }
    void info(String m)  { log(LogLevel.INFO, m); }
    void error(String m) { log(LogLevel.ERROR, m); }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Async logging* → put events on a ring buffer / queue and let a background thread drain to appenders (the Log4j2 / LMAX approach) — keeps the hot path fast.',
        '*File rotation* → a `RollingFileAppender` that rolls by size or date.',
        '*Thread safety* → synchronize the append, or give each appender its own queue.',
        '*Structured logs* → a JSON `Formatter`; the rest is unchanged.',
      ]},
    ]},
  ],
}

const CHESS = {
  kind: 'lld', slug: 'chess', title: 'Design Chess',
  companies: ['Amazon', 'Google', 'Microsoft'], difficulty: 'hard', minutes: 24, status: 'ready',
  summary: 'Pieces with their own movement rules, turn flow, and move validation incl. check.',
  sections: [
    { h: 'Clarify the requirements', body: [
      { ul: [
        '8×8 board; six piece types, each with distinct **movement rules**.',
        'Two players alternate; a move is legal only if it follows the piece’s rules **and** does not leave your own king in check.',
        'Detect check, checkmate and stalemate; support special moves (castling, en passant, promotion) as extensions.',
      ]},
    ]},
    { h: 'Core entities', body: [
      { ul: [
        '`Board` of 8×8 `Square`s; each square may hold a `Piece`.',
        '`Piece` (abstract) → `King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`; each overrides `canMove(board, from, to)` / `candidateMoves(board, from)`.',
        '`Player`, `Move` (from, to, piece, captured), `Game` with `GameStatus` and a move history.',
      ]},
      { callout: 'The design hinges on **polymorphism**: movement lives in each piece subclass, not in a giant `switch (pieceType)` inside the board. Adding a variant piece = a new subclass.' },
    ]},
    { h: 'Move validation', body: [
      { p: 'A move is legal when: (1) the piece’s own rule allows the geometry, (2) the path is clear (except the knight), (3) the target isn’t your own piece, and (4) making the move does not leave **your** king attacked. Point (4) is what beginners miss — validate by simulating the move on a copy and testing for check.' },
      { code: `abstract class Piece {
    final Color color;
    abstract boolean canMove(Board b, Square from, Square to);  // geometry + path
}

class Bishop extends Piece {
    boolean canMove(Board b, Square from, Square to) {
        if (Math.abs(to.row - from.row) != Math.abs(to.col - from.col)) return false;
        return b.isDiagonalClear(from, to) && !b.hasFriendly(to, color);
    }
}

class Game {
    GameStatus makeMove(Player p, Square from, Square to) {
        Piece piece = from.piece();
        if (piece == null || piece.color != p.color()) throw new IllegalMoveException();
        if (!piece.canMove(board, from, to)) throw new IllegalMoveException();

        Board trial = board.copyWithMove(from, to);
        if (trial.isKingInCheck(p.color())) throw new IllegalMoveException();  // rule (4)

        board.apply(from, to); history.push(new Move(from, to, piece));
        Color opp = p.color().opposite();
        if (board.isKingInCheck(opp))
            return board.hasLegalMove(opp) ? GameStatus.CHECK : GameStatus.CHECKMATE;
        return board.hasLegalMove(opp) ? GameStatus.IN_PROGRESS : GameStatus.STALEMATE;
    }
}`, lang: 'java' },
    ]},
    { h: 'Follow-ups to expect', body: [
      { ul: [
        '*Special moves* → castling (king + rook, neither moved, path clear/safe), en passant (needs last move), promotion — each a targeted rule, which is why move history matters.',
        '*Undo* → **Command / Memento**: each `Move` records enough to reverse it.',
        '*Checkmate detection* → “king in check AND no legal move removes it” — reuses the same validation.',
        '*AI opponent* → minimax with alpha-beta over `candidateMoves`.',
      ]},
    ]},
  ],
}

// ─────────────────────────────────────────────────────────────────────────────

export const QUESTIONS = {
  lld: [
    PARKING_LOT, ELEVATOR, LRU_CACHE, SPLITWISE, VENDING_MACHINE,
    BOOKMYSHOW, TIC_TAC_TOE, SNAKE_LADDER, NOTIFICATION_SERVICE, LOGGER, CHESS,
  ],
  hld: [
    URL_SHORTENER, NEWS_FEED, CHAT_SYSTEM, RATE_LIMITER, VIDEO_STREAMING,
    { kind: 'hld', slug: 'uber',              title: 'Design Uber / Lyft (ride-hailing)',    companies: ['Uber', 'Lyft', 'Amazon'], difficulty: 'hard', minutes: 28, status: 'soon', summary: 'Match riders to nearby drivers using geospatial indexing and real-time location.' },
    { kind: 'hld', slug: 'web-crawler',       title: 'Design a Web Crawler',                 companies: ['Google', 'Amazon'],    difficulty: 'hard',   minutes: 24, status: 'soon', summary: 'Politely crawl billions of pages: frontier, dedup, freshness and politeness.' },
    { kind: 'hld', slug: 'typeahead',         title: 'Design Search Autocomplete (typeahead)', companies: ['Google', 'Meta'],    difficulty: 'medium', minutes: 20, status: 'soon', summary: 'Sub-50ms prefix suggestions from a trie, ranked by popularity.' },
    { kind: 'hld', slug: 'dropbox',           title: 'Design Dropbox / Google Drive',        companies: ['Dropbox', 'Google'],   difficulty: 'hard',   minutes: 26, status: 'soon', summary: 'File sync and sharing with chunking, dedup, metadata and conflict handling.' },
    { kind: 'hld', slug: 'distributed-cache', title: 'Design a Distributed Cache',           companies: ['Amazon', 'Meta'],      difficulty: 'hard',   minutes: 24, status: 'soon', summary: 'Sharding via consistent hashing, replication, eviction and hot-key handling.' },
    { kind: 'hld', slug: 'payment-system',    title: 'Design a Payment System',              companies: ['Stripe', 'PayPal', 'Amazon'], difficulty: 'hard', minutes: 26, status: 'soon', summary: 'Idempotency, the ledger, double-entry accounting and exactly-once semantics.' },
  ],
}

// ─────────────────────────────────────────────────────────────────────────────

export function findQuestion(kind, slug) {
  return (QUESTIONS[kind] || []).find(q => q.slug === slug) || null
}
export function questionCount() {
  return Object.values(QUESTIONS).reduce((n, list) => n + list.length, 0)
}
export function readyQuestionCount() {
  return Object.values(QUESTIONS).reduce((n, list) => n + list.filter(q => q.status === 'ready').length, 0)
}
export { DIFF }
