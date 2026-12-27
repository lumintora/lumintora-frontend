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
}`, lang: 'java',
      py: `from enum import IntEnum
from datetime import datetime

class SpotSize(IntEnum):
    MOTORCYCLE = 0; COMPACT = 1; LARGE = 2

class Vehicle:
    def required_size(self): raise NotImplementedError
class Car(Vehicle):
    def required_size(self): return SpotSize.COMPACT

class ParkingSpot:
    def __init__(self, id, size):
        self.id, self.size, self._vehicle = id, size, None   # None = free (encapsulated)
    def is_free(self): return self._vehicle is None
    def fits(self, v): return self.is_free() and self.size >= v.required_size()
    def assign(self, v): self._vehicle = v
    def release(self): self._vehicle = None

class ParkingLot:
    def __init__(self, levels, fee_strategy):
        self.levels, self.fee_strategy = levels, fee_strategy   # injected (Strategy + DIP)
    def park(self, v):                              # guard with a lock across gates
        for level in self.levels:
            spot = level.find_spot(v)               # size-fit allocation
            if spot:
                spot.assign(v); return Ticket(spot, datetime.now())
        raise LotFullError()
    def unpark(self, t):
        t.spot.release()
        return self.fee_strategy.price(t.entry_time, datetime.now())`,
      go: `type SpotSize int

const (
    Motorcycle SpotSize = iota
    Compact
    Large
)

type Vehicle interface{ RequiredSize() SpotSize }

type Car struct{}

func (Car) RequiredSize() SpotSize { return Compact }

type ParkingSpot struct {
    ID      string
    Size    SpotSize
    vehicle Vehicle // nil when free — encapsulated
}

func (s *ParkingSpot) IsFree() bool        { return s.vehicle == nil }
func (s *ParkingSpot) Fits(v Vehicle) bool { return s.IsFree() && s.Size >= v.RequiredSize() }
func (s *ParkingSpot) Assign(v Vehicle)    { s.vehicle = v }
func (s *ParkingSpot) Release()            { s.vehicle = nil }

type ParkingLot struct {
    mu          sync.Mutex
    Levels      []*Level
    FeeStrategy FeeStrategy // injected (Strategy + DIP)
}

func (p *ParkingLot) Park(v Vehicle) (*Ticket, error) {
    p.mu.Lock()
    defer p.mu.Unlock()
    for _, level := range p.Levels {
        if spot := level.FindSpot(v); spot != nil { // size-fit allocation
            spot.Assign(v)
            return &Ticket{Spot: spot, EntryTime: time.Now()}, nil
        }
    }
    return nil, ErrLotFull
}

func (p *ParkingLot) Unpark(t *Ticket) float64 {
    t.Spot.Release()
    return p.FeeStrategy.Price(t.EntryTime, time.Now())
}`,
      ts: `enum SpotSize { Motorcycle, Compact, Large }

interface Vehicle { requiredSize(): SpotSize }
class Car implements Vehicle { requiredSize() { return SpotSize.Compact; } }

class ParkingSpot {
    private vehicle: Vehicle | null = null;        // null = free (encapsulated)
    constructor(readonly id: string, readonly size: SpotSize) {}
    isFree(): boolean { return this.vehicle === null; }
    fits(v: Vehicle): boolean { return this.isFree() && this.size >= v.requiredSize(); }
    assign(v: Vehicle): void { this.vehicle = v; }
    release(): void { this.vehicle = null; }
}

class ParkingLot {
    constructor(private levels: Level[], private feeStrategy: FeeStrategy) {}  // injected
    park(v: Vehicle): Ticket {                      // serialize across gates (lock/atomic)
        for (const level of this.levels) {
            const spot = level.findSpot(v);          // size-fit allocation
            if (spot) { spot.assign(v); return new Ticket(spot, Date.now()); }
        }
        throw new LotFullError();
    }
    unpark(t: Ticket): number {
        t.spot.release();
        return this.feeStrategy.price(t.entryTime, Date.now());
    }
}` },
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
}`, lang: 'java',
      py: `from enum import Enum
import heapq

class Direction(Enum):
    UP = 1; DOWN = -1; IDLE = 0

class ElevatorCar:
    def __init__(self):
        self.floor = 0
        self.dir = Direction.IDLE
        self.up = []      # min-heap of targets above
        self.down = []    # max-heap (negated) of targets below

    def add_target(self, f):
        heapq.heappush(self.up if f > self.floor else self.down, f if f > self.floor else -f)
        if self.dir == Direction.IDLE: self._reorient()

    def step(self):
        active = self.up if self.dir == Direction.UP else self.down
        if not active: self._reverse_or_idle(); return
        nxt = active[0] if self.dir == Direction.UP else -active[0]
        self.floor += 1 if nxt > self.floor else -1      # move one floor
        if self.floor == nxt:
            heapq.heappop(active); self._open_doors()

class Dispatcher:                                         # Strategy
    def select(self, cars, request):
        return min(cars, key=lambda c: self._cost(c, request))   # nearest suitable car`,
      go: `type Direction int

const (
    Up Direction = iota
    Down
    Idle
)

type ElevatorCar struct {
    Floor int
    Dir   Direction
    Up    *IntHeap // targets above (min-heap)
    Down  *IntHeap // targets below (max-heap)
}

func (c *ElevatorCar) AddTarget(f int) {
    if f > c.Floor {
        heap.Push(c.Up, f)
    } else {
        heap.Push(c.Down, f)
    }
    if c.Dir == Idle {
        c.reorient()
    }
}

func (c *ElevatorCar) Step() {
    active := c.Up
    if c.Dir == Down {
        active = c.Down
    }
    if active.Len() == 0 {
        c.reverseOrIdle()
        return
    }
    next := active.Peek()
    if next > c.Floor { // move one floor toward the nearest target
        c.Floor++
    } else {
        c.Floor--
    }
    if c.Floor == next {
        heap.Pop(active)
        c.openDoors()
    }
}

// Dispatcher (Strategy): pick the nearest suitable car.
func Select(cars []*ElevatorCar, r HallRequest) *ElevatorCar {
    best, bestCost := cars[0], cost(cars[0], r)
    for _, c := range cars[1:] {
        if cc := cost(c, r); cc < bestCost {
            best, bestCost = c, cc
        }
    }
    return best
}`,
      ts: `enum Direction { Up, Down, Idle }

class ElevatorCar {
    floor = 0;
    dir: Direction = Direction.Idle;
    up: number[] = [];      // targets above, kept sorted ascending
    down: number[] = [];    // targets below, kept sorted descending

    addTarget(f: number): void {
        (f > this.floor ? this.up : this.down).push(f);
        this.up.sort((a, b) => a - b);
        this.down.sort((a, b) => b - a);
        if (this.dir === Direction.Idle) this.reorient();
    }

    step(): void {
        const active = this.dir === Direction.Up ? this.up : this.down;
        if (active.length === 0) { this.reverseOrIdle(); return; }
        const next = active[0];
        this.floor += Math.sign(next - this.floor);   // move one floor
        if (this.floor === next) { active.shift(); this.openDoors(); }
    }
}

// Dispatcher (Strategy): nearest suitable car.
function select(cars: ElevatorCar[], r: HallRequest): ElevatorCar {
    return cars.reduce((best, c) => (cost(c, r) < cost(best, r) ? c : best));
}` },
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
}`, lang: 'java',
      py: `class Node:
    __slots__ = ('key', 'val', 'prev', 'next')
    def __init__(self, k=0, v=0):
        self.key, self.val, self.prev, self.next = k, v, None, None

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.map = {}                          # key -> node
        self.head, self.tail = Node(), Node()  # sentinels
        self.head.next, self.tail.prev = self.tail, self.head

    def get(self, key):
        n = self.map.get(key)
        if not n: return -1
        self._move_to_front(n)                 # mark most-recently-used
        return n.val

    def put(self, key, val):
        n = self.map.get(key)
        if n:
            n.val = val; self._move_to_front(n); return
        if len(self.map) == self.cap:
            lru = self.tail.prev
            self._remove(lru); del self.map[lru.key]
        fresh = Node(key, val)
        self.map[key] = fresh; self._add_front(fresh)

    def _remove(self, n): n.prev.next, n.next.prev = n.next, n.prev
    def _add_front(self, n):
        n.next, n.prev = self.head.next, self.head
        self.head.next.prev = n; self.head.next = n
    def _move_to_front(self, n): self._remove(n); self._add_front(n)`,
      go: `type node struct {
    key, val   int
    prev, next *node
}

type LRUCache struct {
    cap        int
    m          map[int]*node
    head, tail *node // sentinels
}

func Constructor(capacity int) LRUCache {
    h, t := &node{}, &node{}
    h.next, t.prev = t, h
    return LRUCache{cap: capacity, m: map[int]*node{}, head: h, tail: t}
}

func (c *LRUCache) Get(key int) int {
    n, ok := c.m[key]
    if !ok {
        return -1
    }
    c.moveToFront(n) // mark most-recently-used
    return n.val
}

func (c *LRUCache) Put(key, val int) {
    if n, ok := c.m[key]; ok {
        n.val = val
        c.moveToFront(n)
        return
    }
    if len(c.m) == c.cap {
        lru := c.tail.prev
        c.remove(lru)
        delete(c.m, lru.key)
    }
    n := &node{key: key, val: val}
    c.m[key] = n
    c.addFront(n)
}

func (c *LRUCache) remove(n *node) { n.prev.next, n.next.prev = n.next, n.prev }
func (c *LRUCache) addFront(n *node) {
    n.next, n.prev = c.head.next, c.head
    c.head.next.prev = n
    c.head.next = n
}
func (c *LRUCache) moveToFront(n *node) { c.remove(n); c.addFront(n) }`,
      ts: `class DNode {
    prev: DNode | null = null;
    next: DNode | null = null;
    constructor(public key = 0, public val = 0) {}
}

class LRUCache {
    private map = new Map<number, DNode>();
    private head = new DNode();
    private tail = new DNode();
    constructor(private cap: number) {
        this.head.next = this.tail;
        this.tail.prev = this.head;
    }
    get(key: number): number {
        const n = this.map.get(key);
        if (!n) return -1;
        this.moveToFront(n);                   // mark most-recently-used
        return n.val;
    }
    put(key: number, val: number): void {
        const n = this.map.get(key);
        if (n) { n.val = val; this.moveToFront(n); return; }
        if (this.map.size === this.cap) {
            const lru = this.tail.prev!;
            this.remove(lru); this.map.delete(lru.key);
        }
        const fresh = new DNode(key, val);
        this.map.set(key, fresh); this.addFront(fresh);
    }
    private remove(n: DNode) { n.prev!.next = n.next; n.next!.prev = n.prev; }
    private addFront(n: DNode) {
        n.next = this.head.next; n.prev = this.head;
        this.head.next!.prev = n; this.head.next = n;
    }
    private moveToFront(n: DNode) { this.remove(n); this.addFront(n); }
}` },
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
}`, lang: 'java',
      py: `from collections import defaultdict

class Split:
    def __init__(self, user): self.user, self.amount = user, 0.0
class EqualSplit(Split): pass
class ExactSplit(Split):
    def __init__(self, user, amount): super().__init__(user); self.amount = amount
class PercentSplit(Split):
    def __init__(self, user, pct): super().__init__(user); self.pct = pct

class ExpenseManager:
    def __init__(self):
        self.balances = defaultdict(lambda: defaultdict(float))  # balances[a][b] = a owes b

    def add_expense(self, payer, total, splits):
        self._validate(total, splits)                 # percents=100, exacts=total
        for s in splits:
            if s.user == payer: continue
            owed = self._resolve(s, total)
            self._adjust(s.user, payer, owed)         # s.user owes payer`,
      go: `type Split interface {
    User() *User
    Owed(total float64) float64 // Strategy: each split type resolves differently
}

type EqualSplit struct {
    user *User
    n    int
}

func (s EqualSplit) User() *User                { return s.user }
func (s EqualSplit) Owed(total float64) float64 { return total / float64(s.n) }

// ExactSplit and PercentSplit implement Owed their own way.

type ExpenseManager struct {
    balances map[*User]map[*User]float64 // balances[a][b] = how much a owes b
}

func (m *ExpenseManager) AddExpense(payer *User, total float64, splits []Split) {
    validate(total, splits) // percents=100, exacts=total
    for _, s := range splits {
        if s.User() == payer {
            continue
        }
        m.adjust(s.User(), payer, s.Owed(total)) // s.User owes payer
    }
}`,
      ts: `abstract class Split {
    amount = 0;                          // resolved owed amount
    constructor(public user: User) {}
    abstract owed(total: number): number;    // Strategy
}
class EqualSplit extends Split { constructor(user: User, private n: number) { super(user); } owed(t: number) { return t / this.n; } }
class ExactSplit extends Split { owed() { return this.amount; } }
class PercentSplit extends Split { constructor(user: User, private pct: number) { super(user); } owed(t: number) { return (t * this.pct) / 100; } }

class ExpenseManager {
    // balances[a][b] = how much a owes b
    private balances = new Map<User, Map<User, number>>();

    addExpense(payer: User, total: number, splits: Split[]): void {
        this.validate(total, splits);                 // percents=100, exacts=total
        for (const s of splits) {
            if (s.user === payer) continue;
            this.adjust(s.user, payer, s.owed(total)); // s.user owes payer
        }
    }
}` },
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
}`, lang: 'java',
      py: `from abc import ABC, abstractmethod

class State(ABC):
    @abstractmethod
    def select_product(self, m, code): ...
    @abstractmethod
    def insert_money(self, m, amount): ...
    @abstractmethod
    def dispense(self, m): ...
    @abstractmethod
    def cancel(self, m): ...

class IdleState(State):
    def select_product(self, m, code):
        m.selected = code
        m.state = SelectingState()                # transition
    def insert_money(self, m, a): raise RuntimeError("select a product first")
    def dispense(self, m): raise RuntimeError("nothing selected")
    def cancel(self, m): pass                      # no-op

class VendingMachine:
    def __init__(self):
        self.state = IdleState()
        self.selected = None; self.balance = 0
    # delegate all actions to the current state
    def insert_money(self, a): self.state.insert_money(self, a)
    def select_product(self, c): self.state.select_product(self, c)`,
      go: `type State interface {
    SelectProduct(m *VendingMachine, code string)
    InsertMoney(m *VendingMachine, amount int)
    Dispense(m *VendingMachine)
    Cancel(m *VendingMachine)
}

type IdleState struct{}

func (IdleState) SelectProduct(m *VendingMachine, code string) {
    m.selected = code
    m.state = SelectingState{} // transition
}
func (IdleState) InsertMoney(m *VendingMachine, a int) { panic("select a product first") }
func (IdleState) Dispense(m *VendingMachine)           { panic("nothing selected") }
func (IdleState) Cancel(m *VendingMachine)             {} // no-op

type VendingMachine struct {
    state    State
    selected string
    balance  int
}

// delegate all actions to the current state
func (m *VendingMachine) InsertMoney(a int)      { m.state.InsertMoney(m, a) }
func (m *VendingMachine) SelectProduct(c string) { m.state.SelectProduct(m, c) }`,
      ts: `interface State {
    selectProduct(m: VendingMachine, code: string): void;
    insertMoney(m: VendingMachine, amount: number): void;
    dispense(m: VendingMachine): void;
    cancel(m: VendingMachine): void;
}

class IdleState implements State {
    selectProduct(m: VendingMachine, code: string): void {
        m.selected = code;
        m.setState(new SelectingState());         // transition
    }
    insertMoney(): void { throw new Error("select a product first"); }
    dispense(): void { throw new Error("nothing selected"); }
    cancel(): void { /* no-op */ }
}

class VendingMachine {
    private state: State = new IdleState();
    selected: string | null = null;
    balance = 0;
    setState(s: State): void { this.state = s; }
    // delegate all actions to the current state
    insertMoney(a: number): void { this.state.insertMoney(this, a); }
    selectProduct(c: string): void { this.state.selectProduct(this, c); }
}` },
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
}`, lang: 'java',
      py: `from datetime import datetime, timedelta

class BookingService:
    # Phase 1: atomically hold the seats (CAS keeps it race-free).
    def hold(self, show_id, seat_ids, user):
        held = show_seat_repo.mark_held_if_available(
            show_id, seat_ids, user.id, datetime.now() + timedelta(seconds=300))
        if held != len(seat_ids):               # someone grabbed one first
            show_seat_repo.release_held_by(user.id, show_id, seat_ids)
            raise SeatsUnavailableError()
        return booking_repo.create(user, show_id, seat_ids, Status.PENDING)

    # Phase 2: on successful payment, flip HELD -> BOOKED.
    def confirm(self, booking, payment):
        if not payment.is_successful:
            self.release(booking); raise PaymentFailedError()
        show_seat_repo.mark_booked(booking.show_id, booking.seat_ids)
        booking.status = Status.CONFIRMED`,
      go: `type BookingService struct {
    seats    ShowSeatRepo
    bookings BookingRepo
}

// Phase 1: atomically hold the seats (CAS keeps it race-free).
func (s *BookingService) Hold(showID string, seatIDs []string, u *User) (*Booking, error) {
    held := s.seats.MarkHeldIfAvailable(showID, seatIDs, u.ID, time.Now().Add(300*time.Second))
    if held != len(seatIDs) { // someone grabbed one first
        s.seats.ReleaseHeldBy(u.ID, showID, seatIDs)
        return nil, ErrSeatsUnavailable
    }
    return s.bookings.Create(u, showID, seatIDs, Pending), nil
}

// Phase 2: on successful payment, flip HELD -> BOOKED.
func (s *BookingService) Confirm(b *Booking, p Payment) error {
    if !p.Successful() {
        s.release(b)
        return ErrPaymentFailed
    }
    s.seats.MarkBooked(b.ShowID, b.SeatIDs)
    b.Status = Confirmed
    return nil
}`,
      ts: `class BookingService {
    // Phase 1: atomically hold the seats (CAS keeps it race-free).
    hold(showId: string, seatIds: string[], user: User): Booking {
        const held = showSeatRepo.markHeldIfAvailable(
            showId, seatIds, user.id, Date.now() + 300_000);
        if (held !== seatIds.length) {            // someone grabbed one first
            showSeatRepo.releaseHeldBy(user.id, showId, seatIds);
            throw new SeatsUnavailableError();
        }
        return bookingRepo.create(user, showId, seatIds, Status.Pending);
    }

    // Phase 2: on successful payment, flip HELD -> BOOKED.
    confirm(b: Booking, p: Payment): void {
        if (!p.isSuccessful) { this.release(b); throw new PaymentFailedError(); }
        showSeatRepo.markBooked(b.showId, b.seatIds);
        b.status = Status.Confirmed;
    }
}` },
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
}`, lang: 'java',
      py: `class Game:
    def __init__(self, n=3):
        self.n = n
        self.rows = [0]*n; self.cols = [0]*n    # signed counts: +1 per X, -1 per O
        self.diag = self.anti = 0
        self.grid = [[None]*n for _ in range(n)]
        self.moves = 0

    def move(self, player, r, c):
        if self.grid[r][c] is not None: raise IllegalMove()
        self.grid[r][c] = player.symbol
        v = 1 if player.symbol == 'X' else -1
        self.rows[r] += v; self.cols[c] += v
        if r == c: self.diag += v
        if r + c == self.n - 1: self.anti += v
        if self.n in (abs(self.rows[r]), abs(self.cols[c]), abs(self.diag), abs(self.anti)):
            return GameState.WIN
        self.moves += 1
        return GameState.DRAW if self.moves == self.n * self.n else GameState.IN_PROGRESS`,
      go: `type Game struct {
    n          int
    rows, cols []int // signed counts: +1 per X, -1 per O
    diag, anti int
    grid       [][]Symbol
    moves      int
}

func (g *Game) Move(p Player, r, c int) GameState {
    if g.grid[r][c] != Empty {
        panic("illegal move")
    }
    g.grid[r][c] = p.Symbol
    v := 1
    if p.Symbol == O {
        v = -1
    }
    g.rows[r] += v
    g.cols[c] += v
    if r == c {
        g.diag += v
    }
    if r+c == g.n-1 {
        g.anti += v
    }
    if abs(g.rows[r]) == g.n || abs(g.cols[c]) == g.n || abs(g.diag) == g.n || abs(g.anti) == g.n {
        return Win
    }
    g.moves++
    if g.moves == g.n*g.n {
        return Draw
    }
    return InProgress
}`,
      ts: `class Game {
    private rows: number[]; private cols: number[];   // signed: +1 per X, -1 per O
    private diag = 0; private anti = 0;
    private grid: (Symbol | null)[][];
    private moves = 0;
    constructor(private n = 3) {
        this.rows = Array(n).fill(0); this.cols = Array(n).fill(0);
        this.grid = Array.from({ length: n }, () => Array(n).fill(null));
    }
    move(p: Player, r: number, c: number): GameState {
        if (this.grid[r][c] !== null) throw new Error("illegal move");
        this.grid[r][c] = p.symbol;
        const v = p.symbol === Symbol.X ? 1 : -1;
        this.rows[r] += v; this.cols[c] += v;
        if (r === c) this.diag += v;
        if (r + c === this.n - 1) this.anti += v;
        if ([this.rows[r], this.cols[c], this.diag, this.anti].some(x => Math.abs(x) === this.n))
            return GameState.Win;
        return (++this.moves === this.n * this.n) ? GameState.Draw : GameState.InProgress;
    }
}` },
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
}`, lang: 'java',
      py: `from collections import deque

class Game:
    def __init__(self, board, dice, players):
        self.board, self.dice = board, dice
        self.turns = deque(players)              # round-robin order

    def play(self):
        while True:
            p = self.turns.popleft()
            nxt = p.position + self.dice.roll()
            if nxt <= self.board.size:
                nxt = self.board.jump_from(nxt)  # apply snake/ladder if any
                p.position = nxt
                if nxt == self.board.size:
                    return p                     # winner
            # else: overshoot, stay put
            self.turns.append(p)                 # back of the queue`,
      go: `type Game struct {
    Board *Board
    Dice  Dice
    Turns []*Player // round-robin order
}

func (g *Game) Play() *Player {
    for {
        p := g.Turns[0]
        g.Turns = g.Turns[1:]
        next := p.Position + g.Dice.Roll()
        if next <= g.Board.Size {
            next = g.Board.JumpFrom(next) // apply snake/ladder if any
            p.Position = next
            if next == g.Board.Size {
                return p // winner
            }
        } // else: overshoot, stay put
        g.Turns = append(g.Turns, p) // back of the queue
    }
}`,
      ts: `class Game {
    constructor(private board: Board, private dice: Dice, private turns: Player[]) {}  // round-robin

    play(): Player {
        while (true) {
            const p = this.turns.shift()!;
            let next = p.position + this.dice.roll();
            if (next <= this.board.size) {
                next = this.board.jumpFrom(next);       // apply snake/ladder if any
                p.position = next;
                if (next === this.board.size) return p; // winner
            }                                           // else: overshoot, stay put
            this.turns.push(p);                         // back of the queue
        }
    }
}` },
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
}`, lang: 'java',
      py: `from abc import ABC, abstractmethod
import time

class NotificationChannel(ABC):
    @abstractmethod
    def send(self, msg): ...

# Retry via decoration — any channel gains backoff, none is modified (OCP).
class RetryingChannel(NotificationChannel):
    def __init__(self, inner, max_tries): self.inner, self.max = inner, max_tries
    def send(self, msg):
        for i in range(1, self.max + 1):
            try:
                self.inner.send(msg); return
            except TransientError:
                if i == self.max: raise
                time.sleep(backoff(i))

class NotificationService:
    def __init__(self, channels, queue):
        self.channels, self.queue = channels, queue   # injected

    def notify(self, user, template_id, data):
        base = templates.render(template_id, data)
        for t in user.preferences.enabled_channels:
            self.queue.enqueue(Job(t, base.for_user(user)))   # async`,
      go: `type NotificationChannel interface{ Send(m Message) error }

// Retry via decoration — any channel gains backoff, none is modified (OCP).
type RetryingChannel struct {
    inner NotificationChannel
    max   int
}

func (r RetryingChannel) Send(m Message) error {
    var err error
    for i := 1; i <= r.max; i++ {
        if err = r.inner.Send(m); err == nil {
            return nil
        }
        if !isTransient(err) || i == r.max {
            return err
        }
        time.Sleep(backoff(i))
    }
    return err
}

type NotificationService struct {
    channels map[ChannelType]NotificationChannel // injected
    queue    Queue
}

func (s *NotificationService) Notify(u *User, templateID string, data map[string]any) {
    base := templates.Render(templateID, data)
    for _, t := range u.Preferences.EnabledChannels() {
        s.queue.Enqueue(Job{t, base.ForUser(u)}) // async
    }
}`,
      ts: `interface NotificationChannel { send(m: Message): void }

// Retry via decoration — any channel gains backoff, none is modified (OCP).
class RetryingChannel implements NotificationChannel {
    constructor(private inner: NotificationChannel, private max: number) {}
    send(m: Message): void {
        for (let i = 1; ; i++) {
            try { this.inner.send(m); return; }
            catch (e) {
                if (!(e instanceof TransientError) || i === this.max) throw e;
                sleep(backoff(i));
            }
        }
    }
}

class NotificationService {
    constructor(
        private channels: Map<ChannelType, NotificationChannel>,   // injected
        private queue: Queue,
    ) {}
    notify(u: User, templateId: string, data: Record<string, unknown>): void {
        const base = templates.render(templateId, data);
        for (const t of u.preferences.enabledChannels())
            this.queue.enqueue(new Job(t, base.forUser(u)));        // async
    }
}` },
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
}`, lang: 'java',
      py: `from enum import IntEnum
from datetime import datetime
import threading

class LogLevel(IntEnum):
    DEBUG = 0; INFO = 1; WARN = 2; ERROR = 3   # order = severity

class Appender:                                 # Strategy
    def append(self, event): raise NotImplementedError

class ConsoleAppender(Appender):
    def __init__(self, fmt): self.fmt, self._lock = fmt, threading.Lock()
    def append(self, event):
        with self._lock: print(self.fmt.format(event))

class Logger:
    def __init__(self, threshold, appenders):
        self.threshold, self.appenders = threshold, appenders   # injected

    def log(self, level, msg):
        if level < self.threshold: return                        # filter cheaply
        event = LogEvent(level, msg, datetime.now(), threading.current_thread().name)
        for a in self.appenders: a.append(event)                 # fan out

    def info(self, m):  self.log(LogLevel.INFO, m)
    def error(self, m): self.log(LogLevel.ERROR, m)`,
      go: `type LogLevel int

const (
    Debug LogLevel = iota
    Info
    Warn
    Error
)

type Formatter interface{ Format(e LogEvent) string }
type Appender interface{ Append(e LogEvent) }

type ConsoleAppender struct {
    fmt Formatter
    mu  sync.Mutex
}

func (a *ConsoleAppender) Append(e LogEvent) {
    a.mu.Lock()
    defer a.mu.Unlock()
    fmt.Println(a.fmt.Format(e))
}

type Logger struct {
    threshold LogLevel
    appenders []Appender // injected — add/remove freely
}

func (l *Logger) Log(level LogLevel, msg string) {
    if level < l.threshold { // filter cheaply
        return
    }
    e := LogEvent{level, msg, time.Now()}
    for _, a := range l.appenders { // fan out
        a.Append(e)
    }
}

func (l *Logger) Info(m string)  { l.Log(Info, m) }
func (l *Logger) Error(m string) { l.Log(Error, m) }`,
      ts: `enum LogLevel { Debug, Info, Warn, Error }   // order = severity

interface Formatter { format(e: LogEvent): string }
interface Appender  { append(e: LogEvent): void }

class ConsoleAppender implements Appender {
    constructor(private fmt: Formatter) {}
    append(e: LogEvent): void { console.log(this.fmt.format(e)); }
}

class Logger {
    constructor(
        private threshold: LogLevel,
        private appenders: Appender[],           // injected — add/remove freely
    ) {}
    log(level: LogLevel, msg: string): void {
        if (level < this.threshold) return;      // filter cheaply
        const e: LogEvent = { level, msg, at: Date.now() };
        for (const a of this.appenders) a.append(e);   // fan out
    }
    info(m: string): void  { this.log(LogLevel.Info, m); }
    error(m: string): void { this.log(LogLevel.Error, m); }
}` },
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
}`, lang: 'java',
      py: `from abc import ABC, abstractmethod

class Piece(ABC):
    def __init__(self, color): self.color = color
    @abstractmethod
    def can_move(self, board, frm, to): ...        # geometry + path

class Bishop(Piece):
    def can_move(self, board, frm, to):
        if abs(to.row - frm.row) != abs(to.col - frm.col): return False
        return board.is_diagonal_clear(frm, to) and not board.has_friendly(to, self.color)

class Game:
    def make_move(self, player, frm, to):
        piece = frm.piece
        if piece is None or piece.color != player.color: raise IllegalMove()
        if not piece.can_move(self.board, frm, to): raise IllegalMove()

        trial = self.board.copy_with_move(frm, to)
        if trial.is_king_in_check(player.color): raise IllegalMove()   # rule (4)

        self.board.apply(frm, to); self.history.append(Move(frm, to, piece))
        opp = player.color.opposite()
        if self.board.is_king_in_check(opp):
            return GameStatus.CHECK if self.board.has_legal_move(opp) else GameStatus.CHECKMATE
        return GameStatus.IN_PROGRESS if self.board.has_legal_move(opp) else GameStatus.STALEMATE`,
      go: `type Piece interface {
    Color() Color
    CanMove(b *Board, from, to Square) bool // geometry + path
}

type Bishop struct{ color Color }

func (p Bishop) Color() Color { return p.color }
func (p Bishop) CanMove(b *Board, from, to Square) bool {
    if abs(to.Row-from.Row) != abs(to.Col-from.Col) {
        return false
    }
    return b.IsDiagonalClear(from, to) && !b.HasFriendly(to, p.color)
}

type Game struct {
    board   *Board
    history []Move
}

func (g *Game) MakeMove(p Player, from, to Square) (GameStatus, error) {
    piece := from.Piece()
    if piece == nil || piece.Color() != p.Color() {
        return 0, ErrIllegalMove
    }
    if !piece.CanMove(g.board, from, to) {
        return 0, ErrIllegalMove
    }
    if g.board.CopyWithMove(from, to).IsKingInCheck(p.Color()) { // rule (4)
        return 0, ErrIllegalMove
    }
    g.board.Apply(from, to)
    g.history = append(g.history, Move{from, to, piece})
    opp := p.Color().Opposite()
    if g.board.IsKingInCheck(opp) {
        if g.board.HasLegalMove(opp) {
            return Check, nil
        }
        return Checkmate, nil
    }
    if g.board.HasLegalMove(opp) {
        return InProgress, nil
    }
    return Stalemate, nil
}`,
      ts: `abstract class Piece {
    constructor(readonly color: Color) {}
    abstract canMove(b: Board, from: Square, to: Square): boolean;  // geometry + path
}

class Bishop extends Piece {
    canMove(b: Board, from: Square, to: Square): boolean {
        if (Math.abs(to.row - from.row) !== Math.abs(to.col - from.col)) return false;
        return b.isDiagonalClear(from, to) && !b.hasFriendly(to, this.color);
    }
}

class Game {
    makeMove(p: Player, from: Square, to: Square): GameStatus {
        const piece = from.piece;
        if (!piece || piece.color !== p.color) throw new IllegalMoveError();
        if (!piece.canMove(this.board, from, to)) throw new IllegalMoveError();

        if (this.board.copyWithMove(from, to).isKingInCheck(p.color))
            throw new IllegalMoveError();                        // rule (4)

        this.board.apply(from, to); this.history.push(new Move(from, to, piece));
        const opp = p.color.opposite();
        if (this.board.isKingInCheck(opp))
            return this.board.hasLegalMove(opp) ? GameStatus.Check : GameStatus.Checkmate;
        return this.board.hasLegalMove(opp) ? GameStatus.InProgress : GameStatus.Stalemate;
    }
}` },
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

const UBER = {
  kind: 'hld', slug: 'uber', title: 'Design Uber / Lyft (ride-hailing)',
  companies: ['Uber', 'Lyft', 'Amazon'], difficulty: 'hard', minutes: 28, status: 'ready',
  summary: 'Match riders to nearby drivers in real time using a geospatial index.',
  sections: [
    { h: 'Requirements', body: [
      { h3: 'Functional' },
      { ul: [
        'Drivers continuously publish their location; riders request a ride from a pickup point.',
        'Match a request to a suitable **nearby** driver; track the trip through its lifecycle.',
        'Live location + ETA for both sides during the trip.',
      ]},
      { h3: 'Non-functional' },
      { ul: ['Low-latency matching; high availability; handle dense cities (many drivers in a small area).'] },
    ]},
    { h: 'Back-of-the-envelope', body: [
      { table: { cols: ['Quantity', 'Estimate'], rows: [
        ['Active drivers', '1–3M concurrent'],
        ['Location pings', 'every 4s → ~hundreds of thousands/sec'],
        ['Ride requests', 'tens of thousands/sec at peak'],
      ]}},
      { p: 'The location write volume is the pressure point — ingest must be cheap, and "find drivers near X" must be O(small).' },
    ]},
    { h: 'The crux: geospatial matching', body: [
      { p: 'Scanning every driver to find who’s near a rider is O(N) — impossible at city scale. Index drivers by **location cell**:' },
      { ul: [
        '**Geohash / S2 / QuadTree** — divide the map into cells; a driver’s current cell is a short string key.',
        'Keep a map `cell → set of driver_ids` in an in-memory store (Redis). A driver ping updates its cell membership.',
        'To find nearby drivers, read the rider’s cell plus the 8 neighbouring cells — a handful of O(1) lookups, not a scan.',
      ]},
      { callout: 'This "bucket drivers into geo cells, query a few cells" idea is the heart of the answer. Geohash/S2 turn “near me” into a key lookup. Choose cell size so a typical cell holds a manageable number of drivers.' },
    ]},
    { h: 'Architecture', body: [
      { num: [
        'Driver app → **Location service**: ingests pings, updates the driver’s cell in the geo-index (Redis) and last-known location.',
        'Rider requests a ride → **Matching service**: looks up nearby cells, ranks candidate drivers (distance, ETA, rating), and dispatches an offer.',
        'Offers go out over a **persistent connection** (WebSocket) / push; on accept, the **Trip service** creates the trip; on reject/timeout, offer the next driver.',
        'During the trip, location updates stream both ways; an **ETA/Maps service** computes routes and arrival times.',
      ]},
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Ping frequency vs cost* → ~4s balances freshness against write load; adapt by speed/road.',
        '*Dispatch strategy* → nearest isn’t always best; consider ETA, direction, driver acceptance rate; retry on decline with a timeout.',
        '*Surge pricing* → per-cell supply/demand ratio drives a multiplier.',
        '*Hot cities* → shard the geo-index by region; cells keep each shard’s queries local.',
        '*Consistency* → driver location is best-effort/eventually consistent; the trip record is the source of truth and must be durable.',
      ]},
    ]},
  ],
}

const WEB_CRAWLER = {
  kind: 'hld', slug: 'web-crawler', title: 'Design a Web Crawler',
  companies: ['Google', 'Amazon', 'Bloomberg'], difficulty: 'hard', minutes: 24, status: 'ready',
  summary: 'Crawl billions of pages politely, dedup, and keep content fresh.',
  sections: [
    { h: 'Requirements', body: [
      { ul: [
        'Start from seed URLs, fetch pages, extract links, and keep going — to billions of pages.',
        'Be **polite**: respect `robots.txt` and per-domain rate limits.',
        '**Dedup** URLs and content; **re-crawl** to keep the index fresh; be fault-tolerant and distributed.',
      ]},
    ]},
    { h: 'Components', body: [
      { ul: [
        '**URL frontier** — the queue of URLs to fetch; the brain of the crawler. It enforces priority (importance/freshness) and politeness (per-host rate).',
        '**Fetchers** — a pool of workers that download pages (DNS, HTTP), honouring robots.txt.',
        '**Parser / extractor** — pulls links and content; normalises URLs.',
        '**Dedup** — "seen URL?" and "seen content?" checks.',
        '**Storage** — raw pages (object store) + metadata; **Scheduler** — decides when to re-crawl.',
      ]},
    ]},
    { h: 'The two things people get wrong', body: [
      { h3: 'Politeness' },
      { p: 'Hammering one domain gets you banned and is abusive. The frontier is typically **two layers**: a front queue set for priority, and a back queue set where each back queue maps to a single host — a worker pulls from a host queue only after a politeness delay, so one host is never fetched concurrently or too fast.' },
      { h3: 'Dedup at scale' },
      { p: 'You can’t keep billions of URLs in a hash set in memory. Use a **Bloom filter** (or a sharded on-disk "URL seen" store) for the URL set — O(1), tiny memory, with a tunable false-positive rate. For content dedup, hash the normalised page (or use SimHash for near-duplicates).' },
      { warn: 'Watch for crawler traps: infinite calendars, session-id URLs, spider webs. Cap depth/pages per domain and normalise URLs aggressively.' },
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Distributed frontier* → shard by domain hash so politeness state for a host lives on one node.',
        '*Freshness* → prioritise re-crawl by change rate (news > static pages); adaptive scheduling.',
        '*robots.txt* → cache per host with a TTL; fetch before crawling a new domain.',
        '*Dynamic pages* → a headless-render tier for JS-heavy sites (expensive, used selectively).',
      ]},
    ]},
  ],
}

const TYPEAHEAD = {
  kind: 'hld', slug: 'typeahead', title: 'Design Search Autocomplete (typeahead)',
  companies: ['Google', 'Meta', 'Amazon'], difficulty: 'medium', minutes: 20, status: 'ready',
  summary: 'Sub-50ms prefix suggestions, ranked by popularity, at huge query volume.',
  sections: [
    { h: 'Requirements', body: [
      { ul: [
        'As the user types a prefix, return the **top-k** most relevant completions.',
        'Must be **fast** (tens of ms) and reflect what’s **popular / trending**.',
        'Read-heavy; suggestions can lag reality by minutes — eventual freshness is fine.',
      ]},
    ]},
    { h: 'The data structure: a trie with cached top-k', body: [
      { p: 'A **trie** (prefix tree) maps a prefix to the node where all completions branch below. The naive version walks the subtree on every keystroke — too slow. The fix: **precompute and store the top-k completions at every node**, so answering a prefix is a single node lookup + return its cached list.' },
      { callout: 'Trie + top-k-cached-per-node is the canonical answer. Reads become O(prefix length); ranking work moves offline.' },
    ]},
    { h: 'How the data gets there', body: [
      { num: [
        'Search queries stream into a log (**Kafka**).',
        'An offline pipeline **aggregates frequencies** over a window (e.g. last 7 days, weighted toward recent).',
        'A builder **constructs the trie** with top-k per node and ships it to the serving tier (immutable snapshot, swapped atomically).',
        'Serving nodes hold the trie **in memory**; a request walks to the prefix node and returns its top-k.',
      ]},
    ]},
    { h: 'Scaling & deep-dives', body: [
      { ul: [
        '**Shard** the trie by first letter(s) / prefix range; replicate each shard for read throughput and HA.',
        '*Rebuild cadence* → trending terms need frequent rebuilds; do incremental updates for hot prefixes.',
        '*Client side* → debounce keystrokes, cache results, and only query every N ms.',
        '*Personalisation / spell-correction* → blend a personal trie or edit-distance candidates into the ranking.',
      ]},
    ]},
  ],
}

const DROPBOX = {
  kind: 'hld', slug: 'dropbox', title: 'Design Dropbox / Google Drive',
  companies: ['Dropbox', 'Google', 'Microsoft'], difficulty: 'hard', minutes: 26, status: 'ready',
  summary: 'Sync and share files across devices with chunking, dedup and conflict handling.',
  sections: [
    { h: 'Requirements', body: [
      { ul: [
        'Upload, download and **sync** files across a user’s devices; share with others.',
        'Handle **large files** and flaky networks efficiently; keep **versions**.',
        'Changes on one device appear on the others quickly.',
      ]},
    ]},
    { h: 'The key idea: split metadata from blocks', body: [
      { p: 'Don’t treat a file as one blob. Split every file into **chunks** (e.g. 4 MB, ideally content-defined). Then the system has two planes:' },
      { ul: [
        '**Block storage** — the chunks themselves, content-addressed by hash, in object storage (S3). Identical chunks are stored once (**dedup**).',
        '**Metadata service** — the file tree, versions, and the ordered list of chunk hashes that make up each file.',
      ]},
      { callout: 'Chunking + content-addressed blocks gives you three wins at once: **delta sync** (upload only changed chunks), **dedup** (shared/duplicate data stored once), and **resumable uploads** (retry failed chunks only).' },
    ]},
    { h: 'Sync flow', body: [
      { num: [
        'A client watcher detects a changed file, chunks it, and asks the metadata service which chunk hashes are **new**.',
        'The client uploads only the missing chunks to block storage, then commits the new file version (chunk list) to metadata.',
        'The metadata service notifies the user’s other devices (long-poll / WebSocket) that something changed.',
        'Those devices fetch the updated metadata and download only the chunks they’re missing.',
      ]},
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Conflicts* → two devices edit offline → keep both as versions ("conflicted copy"), or last-writer-wins with history; never silently lose data.',
        '*Consistency* → metadata is the source of truth and must be strongly consistent per file; blocks are immutable so they’re easy.',
        '*Sharing & permissions* → an ACL layer on the metadata tree.',
        '*Bandwidth* → content-defined chunking so an insert near the start doesn’t re-chunk the whole file.',
      ]},
    ]},
  ],
}

const DISTRIBUTED_CACHE = {
  kind: 'hld', slug: 'distributed-cache', title: 'Design a Distributed Cache',
  companies: ['Amazon', 'Meta', 'Twitter'], difficulty: 'hard', minutes: 24, status: 'ready',
  summary: 'A horizontally-scaled, highly-available in-memory cache (think Redis/Memcached).',
  sections: [
    { h: 'Requirements', body: [
      { ul: [
        'Low-latency `get`/`set` for key-value data, far bigger than one machine’s memory.',
        'Scale out by adding nodes; survive node failures; evict under memory pressure.',
      ]},
    ]},
    { h: 'Sharding: consistent hashing', body: [
      { p: 'Spread keys across N nodes. Naive `hash(key) % N` remaps almost everything when N changes — a cold-cache storm. **Consistent hashing** places nodes and keys on a ring; a key belongs to the next node clockwise. Adding/removing a node only moves the keys in one arc.' },
      { ul: [
        'Use **virtual nodes** (each physical node = many ring points) so load is even and rebalancing is smooth.',
        'The client (or a proxy) hashes the key and routes to the owning node.',
      ]},
      { callout: 'Consistent hashing + virtual nodes is the expected core. The one-line reason: it minimises the keys that move when the cluster resizes.' },
    ]},
    { h: 'Availability & eviction', body: [
      { ul: [
        '**Replication** — each shard has replicas; reads can hit a replica, and a replica is promoted if the primary dies. Choose consistency: async replication (fast, may lose recent writes) vs quorum.',
        '**Membership** — nodes discover each other via **gossip** or a coordinator; clients refresh the ring on change.',
        '**Eviction** — per-node **LRU** (or LFU/TTL) when memory is full — this is the single-node structure from the LRU Cache question.',
      ]},
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Hot keys* → one key overwhelms its shard; mitigate by replicating that key to multiple nodes or caching it client-side.',
        '*Thundering herd / stampede* → on a miss of a popular key, many clients recompute at once; use a lock/single-flight or stale-while-revalidate.',
        '*Write policy* → cache-aside (app manages) vs write-through / write-back.',
        '*Cold start* → warm the cache or accept a ramp; never let a flush take down the DB.',
      ]},
    ]},
  ],
}

const PAYMENT_SYSTEM = {
  kind: 'hld', slug: 'payment-system', title: 'Design a Payment System',
  companies: ['Stripe', 'PayPal', 'Amazon'], difficulty: 'hard', minutes: 26, status: 'ready',
  summary: 'Move money correctly: idempotency, a double-entry ledger, and exactly-once semantics.',
  sections: [
    { h: 'Requirements', body: [
      { ul: [
        'Charge a customer and pay out a merchant via external payment providers (PSPs).',
        '**Correctness is everything**: never double-charge, never lose a payment, always balance the books.',
        'Durable, auditable, and reconcilable against the PSPs.',
      ]},
    ]},
    { h: 'Idempotency — the non-negotiable', body: [
      { p: 'Networks retry. Without protection, a retried "charge $50" charges twice. Every payment request carries a client-generated **idempotency key**; the service records it with the result. A repeat of the same key returns the **first** result instead of charging again.' },
      { bad: 'POST /charge {amount:50}   // a retry charges $50 again', good: 'POST /charge {amount:50, idempotencyKey:"ab12"}  // retry returns the original charge' },
    ]},
    { h: 'The ledger: double-entry', body: [
      { p: 'Model money as a **double-entry ledger**: every transaction writes balanced debit and credit entries across accounts, and entries are **append-only** (never updated). The sum of all entries is always zero — that invariant is how you prove the books balance and audit history.' },
      { code: `-- A $50 charge, as balanced ledger entries (append-only):
txn 9f3  customer:alice     -50.00   (debit)
txn 9f3  platform:holding   +50.00   (credit)
-- later, settle to the merchant:
txn 9f4  platform:holding   -48.50
txn 9f4  merchant:bob       +48.50
txn 9f4  platform:fees      +1.50`, lang: 'text' },
    ]},
    { h: 'Exactly-once with the outside world', body: [
      { p: 'A payment is a **state machine** (INITIATED → PENDING → SUCCEEDED / FAILED), persisted at each step. Talking to a PSP is the risky part:' },
      { ul: [
        'Use the PSP’s own idempotency key so retries don’t double-submit to them.',
        'Emit internal events via the **transactional outbox** pattern (write the event in the same DB transaction as the state change) so you never "charged but forgot to record it".',
        'A **reconciliation job** compares your ledger against the PSP’s settlement reports daily and flags mismatches.',
      ]},
      { warn: 'Never store raw card numbers — tokenize via the PSP (PCI scope). Your system handles tokens and amounts, not PANs.' },
    ]},
    { h: 'Deep-dives / follow-ups', body: [
      { ul: [
        '*Consistency* → the ledger write must be ACID; cross-service steps are eventually consistent via the outbox + retries.',
        '*Webhooks* → PSPs confirm asynchronously; handle out-of-order and duplicate webhooks idempotently.',
        '*Refunds / disputes* → new ledger entries that reverse, never edits of old ones.',
        '*Currencies* → store minor units (integers), record the FX rate used.',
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
    UBER, WEB_CRAWLER, TYPEAHEAD, DROPBOX, DISTRIBUTED_CACHE, PAYMENT_SYSTEM,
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
