/* LLD curriculum — low-level / object-oriented design.
 *
 * Content is author-controlled (never user input). Each "ready" topic ships a
 * complete, runnable example in five languages (Java, Python, Go, TypeScript,
 * C++). Every language's program is written to print the SAME output, which is
 * stored in `output` — that cross-language equality is verified by
 * scripts/verify-lld.mjs, which compiles and runs all five and diffs them.
 *
 * Block types understood by the reader (src/pages/lld/LldTopic.jsx):
 *   { p }        paragraph (inline **bold** and `code`)
 *   { ul: [] }   bullet list
 *   { h3 }       sub-heading
 *   { callout }  highlighted note       { warn } amber note
 *   { bad, good } side-by-side contrast rows
 */

export const LANGS = ['Java', 'Python', 'Go', 'TypeScript', 'C++']

export const SECTIONS = [
  { key: 'oop',        title: 'OOP Foundations',    blurb: 'The four pillars and the modelling instincts every design rests on — encapsulation, abstraction, inheritance, polymorphism, and composition over inheritance.' },
  { key: 'solid',      title: 'SOLID Principles',   blurb: 'Five principles that keep object designs changeable: single responsibility, open/closed, Liskov substitution, interface segregation and dependency inversion.' },
  { key: 'creational', title: 'Creational Patterns', blurb: 'How objects get made — singleton, factory method, abstract factory, builder and prototype — decoupling construction from use.' },
  { key: 'structural', title: 'Structural Patterns', blurb: 'How objects compose into larger structures — adapter, decorator, facade, proxy, composite, bridge and flyweight.' },
  { key: 'behavioral', title: 'Behavioral Patterns', blurb: 'How objects collaborate and share responsibility — strategy, observer, command, state, template method and more.' },
]

// ─────────────────────────────────────────────────────────────────────────────
// SOLID
// ─────────────────────────────────────────────────────────────────────────────

const SRP = {
  key: 'srp', title: 'Single Responsibility Principle', tags: ['SOLID', 'S'],
  summary: 'A class should have one reason to change — one job, one owner.',
  minutes: 8, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'A class should have **one responsibility** — one axis along which it is forced to change. If the way you *compute* an invoice total and the way you *format* it for a receipt both live in the same class, then a change to the print layout and a change to the tax rules both reach into the same code. Two reasons to change means two teams, two risks, one file.' },
      { p: 'Responsibility is really about **who asks for the change**. Finance owns the totals; the design team owns the receipt layout. Split the class along those ownership lines.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'Below, `Invoice` owns the data and the arithmetic (its single job). Formatting moves out to `InvoiceFormatter`. You can change the receipt format — or add an HTML one — without ever touching the money logic, and vice-versa.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'A class name contains "and", or you describe it with "it does X **and** Y".',
        'Unrelated edits keep colliding in the same file / merge conflicts cluster there.',
        'Beware the opposite failure: shattering everything into one-method classes adds indirection without reducing any real reason to change.',
      ]},
    ]},
  ],
  code: {
    Java: `import java.util.*;

record Item(String name, int qty, double price) {}

// One job: hold invoice data and compute its total.
class Invoice {
    final String number;
    final List<Item> items = new ArrayList<>();
    Invoice(String number) { this.number = number; }
    void add(String name, int qty, double price) { items.add(new Item(name, qty, price)); }
    double total() {
        double t = 0;
        for (Item it : items) t += it.qty() * it.price();
        return t;
    }
}

// A separate reason to change: presentation.
class InvoiceFormatter {
    String format(Invoice inv) {
        StringBuilder sb = new StringBuilder("Invoice " + inv.number);
        for (Item it : inv.items)
            sb.append(String.format("%n- %s x%d = %.2f", it.name(), it.qty(), it.qty() * it.price()));
        sb.append(String.format("%nTotal: %.2f", inv.total()));
        return sb.toString();
    }
}

public class Main {
    public static void main(String[] args) {
        Invoice inv = new Invoice("INV-001");
        inv.add("Widget", 2, 25.0);
        inv.add("Gadget", 1, 30.0);
        System.out.println(new InvoiceFormatter().format(inv));
    }
}`,
    Python: `class Invoice:
    """One job: hold invoice data and compute its total."""
    def __init__(self, number):
        self.number = number
        self.items = []  # list of (name, qty, price)

    def add(self, name, qty, price):
        self.items.append((name, qty, price))

    def total(self):
        return sum(qty * price for _, qty, price in self.items)


class InvoiceFormatter:
    """A separate reason to change: presentation."""
    def format(self, inv):
        lines = ["Invoice " + inv.number]
        for name, qty, price in inv.items:
            lines.append("- %s x%d = %.2f" % (name, qty, qty * price))
        lines.append("Total: %.2f" % inv.total())
        return "\\n".join(lines)


inv = Invoice("INV-001")
inv.add("Widget", 2, 25.0)
inv.add("Gadget", 1, 30.0)
print(InvoiceFormatter().format(inv))`,
    Go: `package main

import (
    "fmt"
    "strings"
)

type Item struct {
    Name  string
    Qty   int
    Price float64
}

// One job: hold invoice data and compute its total.
type Invoice struct {
    Number string
    Items  []Item
}

func (inv *Invoice) Add(name string, qty int, price float64) {
    inv.Items = append(inv.Items, Item{name, qty, price})
}

func (inv *Invoice) Total() float64 {
    t := 0.0
    for _, it := range inv.Items {
        t += float64(it.Qty) * it.Price
    }
    return t
}

// A separate reason to change: presentation.
type InvoiceFormatter struct{}

func (InvoiceFormatter) Format(inv *Invoice) string {
    lines := []string{"Invoice " + inv.Number}
    for _, it := range inv.Items {
        lines = append(lines, fmt.Sprintf("- %s x%d = %.2f", it.Name, it.Qty, float64(it.Qty)*it.Price))
    }
    lines = append(lines, fmt.Sprintf("Total: %.2f", inv.Total()))
    return strings.Join(lines, "\\n")
}

func main() {
    inv := &Invoice{Number: "INV-001"}
    inv.Add("Widget", 2, 25.0)
    inv.Add("Gadget", 1, 30.0)
    fmt.Println(InvoiceFormatter{}.Format(inv))
}`,
    TypeScript: `interface Item { name: string; qty: number; price: number }

// One job: hold invoice data and compute its total.
class Invoice {
    number: string;
    items: Item[] = [];
    constructor(number: string) { this.number = number; }
    add(name: string, qty: number, price: number): void {
        this.items.push({ name: name, qty: qty, price: price });
    }
    total(): number {
        return this.items.reduce((t, it) => t + it.qty * it.price, 0);
    }
}

// A separate reason to change: presentation.
class InvoiceFormatter {
    format(inv: Invoice): string {
        const lines: string[] = ["Invoice " + inv.number];
        for (const it of inv.items)
            lines.push("- " + it.name + " x" + it.qty + " = " + (it.qty * it.price).toFixed(2));
        lines.push("Total: " + inv.total().toFixed(2));
        return lines.join("\\n");
    }
}

const inv = new Invoice("INV-001");
inv.add("Widget", 2, 25.0);
inv.add("Gadget", 1, 30.0);
console.log(new InvoiceFormatter().format(inv));`,
    'C++': `#include <iostream>
#include <vector>
#include <string>
#include <cstdio>
using namespace std;

struct Item { string name; int qty; double price; };

// One job: hold invoice data and compute its total.
class Invoice {
public:
    string number;
    vector<Item> items;
    Invoice(string n) : number(n) {}
    void add(string name, int qty, double price) { items.push_back({name, qty, price}); }
    double total() const {
        double t = 0;
        for (auto& it : items) t += it.qty * it.price;
        return t;
    }
};

// A separate reason to change: presentation.
class InvoiceFormatter {
public:
    string format(const Invoice& inv) const {
        char buf[80];
        string out = "Invoice " + inv.number;
        for (auto& it : inv.items) {
            snprintf(buf, sizeof buf, "\\n- %s x%d = %.2f", it.name.c_str(), it.qty, it.qty * it.price);
            out += buf;
        }
        snprintf(buf, sizeof buf, "\\nTotal: %.2f", inv.total());
        out += buf;
        return out;
    }
};

int main() {
    Invoice inv("INV-001");
    inv.add("Widget", 2, 25.0);
    inv.add("Gadget", 1, 30.0);
    cout << InvoiceFormatter().format(inv) << "\\n";
}`,
  },
  output: `Invoice INV-001
- Widget x2 = 50.00
- Gadget x1 = 30.00
Total: 80.00`,
}

const OCP = {
  key: 'ocp', title: 'Open/Closed Principle', tags: ['SOLID', 'O'],
  summary: 'Open for extension, closed for modification — add behaviour without editing tested code.',
  minutes: 9, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'Software should be **open for extension but closed for modification**. Adding a new case should mean adding new code, not re-opening and editing code that already works and is already tested.' },
      { p: 'The classic smell is a growing `if/else` or `switch` on a type tag. Every new shape forces you back into `AreaCalculator`, risking the cases that already pass. Depend on an **abstraction** (`Shape.area()`) instead, and new shapes slot in untouched.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'The calculator below never names a concrete shape. Adding a `Triangle` means writing one new class — the calculator, and every test that covers it, stays closed.' },
      { bad: 'if (s.type == "circle") a = PI*r*r; else if (s.type == "rect") ...  // edit for every new shape', good: 'total += s.area();  // the shape knows its own area; calculator never changes' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'A `switch`/`if-else` on a type field grows every time a new variant appears.',
        'You keep editing and re-testing stable code just to bolt on a new case.',
        'Don’t pre-abstract everything on day one — introduce the seam when the second variant actually arrives.',
      ]},
    ]},
  ],
  code: {
    Java: `import java.util.*;

interface Shape { double area(); }

class Circle implements Shape {
    final double r;
    Circle(double r) { this.r = r; }
    public double area() { return 3.14159 * r * r; }
}

class Rectangle implements Shape {
    final double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    public double area() { return w * h; }
}

// Closed: never edited when a new Shape is added.
class AreaCalculator {
    double total(List<Shape> shapes) {
        double t = 0;
        for (Shape s : shapes) t += s.area();
        return t;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape c = new Circle(2), r = new Rectangle(3, 4);
        System.out.printf("Circle area: %.2f%n", c.area());
        System.out.printf("Rectangle area: %.2f%n", r.area());
        System.out.printf("Total area: %.2f%n", new AreaCalculator().total(List.of(c, r)));
    }
}`,
    Python: `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Circle(Shape):
    def __init__(self, r): self.r = r
    def area(self): return 3.14159 * self.r * self.r

class Rectangle(Shape):
    def __init__(self, w, h): self.w, self.h = w, h
    def area(self): return self.w * self.h

# Closed: never edited when a new Shape is added.
class AreaCalculator:
    def total(self, shapes):
        return sum(s.area() for s in shapes)

c, r = Circle(2), Rectangle(3, 4)
print("Circle area: %.2f" % c.area())
print("Rectangle area: %.2f" % r.area())
print("Total area: %.2f" % AreaCalculator().total([c, r]))`,
    Go: `package main

import "fmt"

type Shape interface{ Area() float64 }

type Circle struct{ R float64 }

func (c Circle) Area() float64 { return 3.14159 * c.R * c.R }

type Rectangle struct{ W, H float64 }

func (r Rectangle) Area() float64 { return r.W * r.H }

// Closed: never edited when a new Shape is added.
func total(shapes []Shape) float64 {
    t := 0.0
    for _, s := range shapes {
        t += s.Area()
    }
    return t
}

func main() {
    c, r := Circle{2}, Rectangle{3, 4}
    fmt.Printf("Circle area: %.2f\\n", c.Area())
    fmt.Printf("Rectangle area: %.2f\\n", r.Area())
    fmt.Printf("Total area: %.2f\\n", total([]Shape{c, r}))
}`,
    TypeScript: `interface Shape { area(): number }

class Circle implements Shape {
    r: number;
    constructor(r: number) { this.r = r; }
    area(): number { return 3.14159 * this.r * this.r; }
}

class Rectangle implements Shape {
    w: number; h: number;
    constructor(w: number, h: number) { this.w = w; this.h = h; }
    area(): number { return this.w * this.h; }
}

// Closed: never edited when a new Shape is added.
class AreaCalculator {
    total(shapes: Shape[]): number {
        return shapes.reduce((t, s) => t + s.area(), 0);
    }
}

const c = new Circle(2), r = new Rectangle(3, 4);
console.log("Circle area: " + c.area().toFixed(2));
console.log("Rectangle area: " + r.area().toFixed(2));
console.log("Total area: " + new AreaCalculator().total([c, r]).toFixed(2));`,
    'C++': `#include <iostream>
#include <vector>
#include <memory>
#include <cstdio>
using namespace std;

struct Shape { virtual double area() const = 0; virtual ~Shape() = default; };

struct Circle : Shape {
    double r;
    Circle(double r) : r(r) {}
    double area() const override { return 3.14159 * r * r; }
};

struct Rectangle : Shape {
    double w, h;
    Rectangle(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
};

// Closed: never edited when a new Shape is added.
double total(const vector<shared_ptr<Shape>>& shapes) {
    double t = 0;
    for (auto& s : shapes) t += s->area();
    return t;
}

int main() {
    shared_ptr<Shape> c = make_shared<Circle>(2);
    shared_ptr<Shape> rect = make_shared<Rectangle>(3, 4);
    printf("Circle area: %.2f\\n", c->area());
    printf("Rectangle area: %.2f\\n", rect->area());
    printf("Total area: %.2f\\n", total({c, rect}));
}`,
  },
  output: `Circle area: 12.57
Rectangle area: 12.00
Total area: 24.57`,
}

const LSP = {
  key: 'lsp', title: 'Liskov Substitution Principle', tags: ['SOLID', 'L'],
  summary: 'Subtypes must be usable anywhere their base type is, with no surprises.',
  minutes: 9, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'If `S` is a subtype of `T`, you must be able to **substitute an `S` wherever a `T` is expected** and the program stays correct. A subclass may not weaken what callers already rely on — no throwing where the base promised a value, no demanding more than the base did.' },
      { p: 'The famous trap: `Square extends Rectangle`. Code that sets width and height independently (perfectly valid on a Rectangle) breaks when handed a Square. The inheritance "is-a" reads fine in English and is wrong in behaviour.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'Model capabilities, not vocabulary. Every `Bird` can `move()`; only a `FlyingBird` can `fly()`. An `Ostrich` is a `Bird` but not a `FlyingBird`, so no caller is ever handed an ostrich and told to make it fly. Each subtype honours exactly the contract of its base.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'A subclass overrides a method to throw `UnsupportedOperationException` / `NotImplementedError`.',
        'Callers check the concrete type (`if (x instanceof Square)`) before trusting a method — the contract leaks.',
        'Fix by splitting the hierarchy along real capabilities, or preferring composition over the forced "is-a".',
      ]},
    ]},
  ],
  code: {
    Java: `import java.util.*;

abstract class Bird {
    final String name;
    Bird(String name) { this.name = name; }
    abstract String move();           // every bird can move
}

// Only some birds add flying — the base never promises it.
abstract class FlyingBird extends Bird {
    FlyingBird(String name) { super(name); }
    String move() { return "flying"; }
}

class Sparrow extends FlyingBird {
    Sparrow() { super("Sparrow"); }
}

class Ostrich extends Bird {
    Ostrich() { super("Ostrich"); }
    String move() { return "walking"; }
}

public class Main {
    // Works for ANY Bird — substitutability holds.
    static void report(Bird b) { System.out.println(b.name + " moves: " + b.move()); }
    public static void main(String[] args) {
        for (Bird b : List.of(new Sparrow(), new Ostrich())) report(b);
    }
}`,
    Python: `from abc import ABC, abstractmethod

class Bird(ABC):
    def __init__(self, name): self.name = name
    @abstractmethod
    def move(self): ...                 # every bird can move

# Only some birds add flying — the base never promises it.
class FlyingBird(Bird):
    def move(self): return "flying"

class Sparrow(FlyingBird):
    def __init__(self): super().__init__("Sparrow")

class Ostrich(Bird):
    def __init__(self): super().__init__("Ostrich")
    def move(self): return "walking"

# Works for ANY Bird — substitutability holds.
def report(b):
    print(b.name + " moves: " + b.move())

for b in [Sparrow(), Ostrich()]:
    report(b)`,
    Go: `package main

import "fmt"

// Go models capability with interfaces, not inheritance.
type Mover interface {
    Name() string
    Move() string
}

type Sparrow struct{}

func (Sparrow) Name() string { return "Sparrow" }
func (Sparrow) Move() string { return "flying" }

type Ostrich struct{}

func (Ostrich) Name() string { return "Ostrich" }
func (Ostrich) Move() string { return "walking" }

// Works for ANY Mover — substitutability holds.
func report(m Mover) {
    fmt.Println(m.Name() + " moves: " + m.Move())
}

func main() {
    for _, m := range []Mover{Sparrow{}, Ostrich{}} {
        report(m)
    }
}`,
    TypeScript: `abstract class Bird {
    name: string;
    constructor(name: string) { this.name = name; }
    abstract move(): string;            // every bird can move
}

// Only some birds add flying — the base never promises it.
abstract class FlyingBird extends Bird {
    move(): string { return "flying"; }
}

class Sparrow extends FlyingBird {
    constructor() { super("Sparrow"); }
}

class Ostrich extends Bird {
    constructor() { super("Ostrich"); }
    move(): string { return "walking"; }
}

// Works for ANY Bird — substitutability holds.
function report(b: Bird): void {
    console.log(b.name + " moves: " + b.move());
}

const birds: Bird[] = [new Sparrow(), new Ostrich()];
for (const b of birds) report(b);`,
    'C++': `#include <iostream>
#include <vector>
#include <memory>
#include <string>
using namespace std;

struct Bird {
    string name;
    Bird(string n) : name(n) {}
    virtual string move() const = 0;    // every bird can move
    virtual ~Bird() = default;
};

// Only some birds add flying — the base never promises it.
struct FlyingBird : Bird {
    FlyingBird(string n) : Bird(n) {}
    string move() const override { return "flying"; }
};

struct Sparrow : FlyingBird { Sparrow() : FlyingBird("Sparrow") {} };

struct Ostrich : Bird {
    Ostrich() : Bird("Ostrich") {}
    string move() const override { return "walking"; }
};

// Works for ANY Bird — substitutability holds.
void report(const Bird& b) { cout << b.name << " moves: " << b.move() << "\\n"; }

int main() {
    vector<shared_ptr<Bird>> birds{ make_shared<Sparrow>(), make_shared<Ostrich>() };
    for (auto& b : birds) report(*b);
}`,
  },
  output: `Sparrow moves: flying
Ostrich moves: walking`,
}

const ISP = {
  key: 'isp', title: 'Interface Segregation Principle', tags: ['SOLID', 'I'],
  summary: 'No client should be forced to depend on methods it does not use.',
  minutes: 8, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'Prefer **many small, focused interfaces** over one fat one. A `Worker` interface with `work()` **and** `eat()` forces a `Robot` to implement `eat()` — a method it has no meaning for, usually "solved" by throwing or returning nothing.' },
      { p: 'Fat interfaces couple unrelated clients: add a method for one implementer and every other is forced to change. Split along how clients actually use the type.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'Here `Workable` and `Eatable` are separate roles. A `Human` implements both; a `Robot` implements only `Workable` and is never asked to eat. Code that just needs work done depends on `Workable` alone.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'Implementers leave methods empty, or throw "not supported".',
        'An interface keeps growing and unrelated callers depend on the whole thing.',
        'ISP is the interface-level echo of SRP: one role per interface.',
      ]},
    ]},
  ],
  code: {
    Java: `import java.util.*;

interface Workable { String work(); }
interface Eatable  { String eat(); }

class Human implements Workable, Eatable {
    final String name;
    Human(String name) { this.name = name; }
    public String work() { return name + ": working"; }
    public String eat()  { return name + ": eating"; }
}

// A robot only works — it is never forced to implement eat().
class Robot implements Workable {
    final String name;
    Robot(String name) { this.name = name; }
    public String work() { return name + ": working"; }
}

public class Main {
    public static void main(String[] args) {
        Human alice = new Human("Alice");
        System.out.println(alice.work());
        System.out.println(alice.eat());
        System.out.println(new Robot("R2D2").work());
    }
}`,
    Python: `from abc import ABC, abstractmethod

class Workable(ABC):
    @abstractmethod
    def work(self): ...

class Eatable(ABC):
    @abstractmethod
    def eat(self): ...

class Human(Workable, Eatable):
    def __init__(self, name): self.name = name
    def work(self): return self.name + ": working"
    def eat(self):  return self.name + ": eating"

# A robot only works — it is never forced to implement eat().
class Robot(Workable):
    def __init__(self, name): self.name = name
    def work(self): return self.name + ": working"

alice = Human("Alice")
print(alice.work())
print(alice.eat())
print(Robot("R2D2").work())`,
    Go: `package main

import "fmt"

type Workable interface{ Work() string }
type Eatable interface{ Eat() string }

type Human struct{ Name string }

func (h Human) Work() string { return h.Name + ": working" }
func (h Human) Eat() string  { return h.Name + ": eating" }

// A robot only works — it satisfies Workable, not Eatable.
type Robot struct{ Name string }

func (r Robot) Work() string { return r.Name + ": working" }

func main() {
    alice := Human{"Alice"}
    fmt.Println(alice.Work())
    fmt.Println(alice.Eat())
    fmt.Println(Robot{"R2D2"}.Work())
}`,
    TypeScript: `interface Workable { work(): string }
interface Eatable  { eat(): string }

class Human implements Workable, Eatable {
    name: string;
    constructor(name: string) { this.name = name; }
    work(): string { return this.name + ": working"; }
    eat(): string  { return this.name + ": eating"; }
}

// A robot only works — it is never forced to implement eat().
class Robot implements Workable {
    name: string;
    constructor(name: string) { this.name = name; }
    work(): string { return this.name + ": working"; }
}

const alice = new Human("Alice");
console.log(alice.work());
console.log(alice.eat());
console.log(new Robot("R2D2").work());`,
    'C++': `#include <iostream>
#include <string>
using namespace std;

struct Workable { virtual string work() const = 0; virtual ~Workable() = default; };
struct Eatable  { virtual string eat()  const = 0; virtual ~Eatable()  = default; };

class Human : public Workable, public Eatable {
    string name;
public:
    Human(string n) : name(n) {}
    string work() const override { return name + ": working"; }
    string eat()  const override { return name + ": eating"; }
};

// A robot only works — it implements Workable alone.
class Robot : public Workable {
    string name;
public:
    Robot(string n) : name(n) {}
    string work() const override { return name + ": working"; }
};

int main() {
    Human alice("Alice");
    cout << alice.work() << "\\n";
    cout << alice.eat()  << "\\n";
    cout << Robot("R2D2").work() << "\\n";
}`,
  },
  output: `Alice: working
Alice: eating
R2D2: working`,
}

const DIP = {
  key: 'dip', title: 'Dependency Inversion Principle', tags: ['SOLID', 'D'],
  summary: 'Depend on abstractions, not concretions — and inject them.',
  minutes: 9, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'High-level policy should not depend on low-level detail; **both depend on an abstraction**. A `Notifier` that `new`s up an `EmailChannel` is welded to email — you can’t add SMS, and you can’t test it without sending real mail.' },
      { p: 'Invert the arrow: define a `Channel` interface, have the concrete channels implement it, and **inject** the channel into the notifier. Now the high-level class owns the abstraction and the details plug into it.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'The `Notifier` below knows only `Channel.send(...)`. Swapping email for SMS — or a fake channel in a test — is a constructor argument, not a code change.' },
      { callout: 'DIP is *why* dependency injection exists: construction of the concrete detail moves to the edge of the system, and the core depends only on interfaces.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'A business class contains `new ConcreteThing()` for an I/O detail (DB, email, clock, HTTP).',
        'You can’t unit-test a class without its real external dependency.',
        'Combine with ISP: inject the smallest interface the client truly needs.',
      ]},
    ]},
  ],
  code: {
    Java: `// Abstraction owned by the high-level policy.
interface Channel { String send(String msg); }

class EmailChannel implements Channel {
    public String send(String msg) { return "[email] " + msg; }
}

class SmsChannel implements Channel {
    public String send(String msg) { return "[sms] " + msg; }
}

// High-level: depends only on Channel, never on a concrete detail.
class Notifier {
    private final Channel channel;
    Notifier(Channel channel) { this.channel = channel; }   // injected
    void notify(String msg) { System.out.println(channel.send(msg)); }
}

public class Main {
    public static void main(String[] args) {
        new Notifier(new EmailChannel()).notify("Hello");
        new Notifier(new SmsChannel()).notify("Hello");
    }
}`,
    Python: `from abc import ABC, abstractmethod

# Abstraction owned by the high-level policy.
class Channel(ABC):
    @abstractmethod
    def send(self, msg): ...

class EmailChannel(Channel):
    def send(self, msg): return "[email] " + msg

class SmsChannel(Channel):
    def send(self, msg): return "[sms] " + msg

# High-level: depends only on Channel, never on a concrete detail.
class Notifier:
    def __init__(self, channel):   # injected
        self.channel = channel
    def notify(self, msg):
        print(self.channel.send(msg))

Notifier(EmailChannel()).notify("Hello")
Notifier(SmsChannel()).notify("Hello")`,
    Go: `package main

import "fmt"

// Abstraction the high-level policy depends on.
type Channel interface{ Send(msg string) string }

type EmailChannel struct{}

func (EmailChannel) Send(msg string) string { return "[email] " + msg }

type SmsChannel struct{}

func (SmsChannel) Send(msg string) string { return "[sms] " + msg }

// High-level: holds a Channel, never a concrete detail.
type Notifier struct{ Channel Channel }

func (n Notifier) Notify(msg string) { fmt.Println(n.Channel.Send(msg)) }

func main() {
    Notifier{EmailChannel{}}.Notify("Hello")
    Notifier{SmsChannel{}}.Notify("Hello")
}`,
    TypeScript: `// Abstraction owned by the high-level policy.
interface Channel { send(msg: string): string }

class EmailChannel implements Channel {
    send(msg: string): string { return "[email] " + msg; }
}

class SmsChannel implements Channel {
    send(msg: string): string { return "[sms] " + msg; }
}

// High-level: depends only on Channel, never on a concrete detail.
class Notifier {
    private channel: Channel;
    constructor(channel: Channel) { this.channel = channel; }   // injected
    notify(msg: string): void { console.log(this.channel.send(msg)); }
}

new Notifier(new EmailChannel()).notify("Hello");
new Notifier(new SmsChannel()).notify("Hello");`,
    'C++': `#include <iostream>
#include <memory>
#include <string>
using namespace std;

// Abstraction owned by the high-level policy.
struct Channel { virtual string send(const string& msg) const = 0; virtual ~Channel() = default; };

struct EmailChannel : Channel {
    string send(const string& msg) const override { return "[email] " + msg; }
};

struct SmsChannel : Channel {
    string send(const string& msg) const override { return "[sms] " + msg; }
};

// High-level: depends only on Channel, never on a concrete detail.
class Notifier {
    shared_ptr<Channel> channel;
public:
    Notifier(shared_ptr<Channel> c) : channel(c) {}   // injected
    void notify(const string& msg) { cout << channel->send(msg) << "\\n"; }
};

int main() {
    Notifier(make_shared<EmailChannel>()).notify("Hello");
    Notifier(make_shared<SmsChannel>()).notify("Hello");
}`,
  },
  output: `[email] Hello
[sms] Hello`,
}

// ─────────────────────────────────────────────────────────────────────────────
// CREATIONAL
// ─────────────────────────────────────────────────────────────────────────────

const SINGLETON = {
  key: 'singleton', title: 'Singleton', tags: ['Creational', 'GoF'],
  summary: 'Exactly one instance, with a global access point.',
  minutes: 8, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'A **Singleton** guarantees a class has only one instance and gives everyone a single way to reach it — a natural fit for a shared config, a connection pool, or a logger where a second copy would be wrong or wasteful.' },
      { p: 'The whole pattern is: a private constructor, one stored instance, and a static accessor that creates it once and returns the same object thereafter.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'Below, two `getInstance()` calls return the *same* object, so a value written through one handle is visible through the other.' },
      { warn: 'Singletons are global mutable state in disguise: they hide dependencies, complicate tests, and need care under concurrency (eager init, or double-checked / lazy-holder idioms). Reach for dependency injection of a single shared instance before a hard singleton.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'Exactly one instance must coordinate access to a shared resource.',
        'Prefer injecting one shared instance (DIP) over a global accessor when you can.',
        'In multithreaded code, make initialization thread-safe or eager.',
      ]},
    ]},
  ],
  code: {
    Java: `import java.util.*;

class Config {
    // Eager, thread-safe: the one instance, created at class load.
    private static final Config INSTANCE = new Config();
    private final Map<String, String> values = new HashMap<>();
    private Config() {}                      // no public constructor
    static Config getInstance() { return INSTANCE; }
    void set(String k, String v) { values.put(k, v); }
    String get(String k) { return values.get(k); }
}

public class Main {
    public static void main(String[] args) {
        Config.getInstance().set("app.name", "Lumintora");
        Config a = Config.getInstance();
        Config b = Config.getInstance();
        System.out.println("same instance: " + (a == b ? "yes" : "no"));
        System.out.println("app.name = " + b.get("app.name"));
    }
}`,
    Python: `class Config:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.values = {}
        return cls._instance

    def set(self, k, v): self.values[k] = v
    def get(self, k):    return self.values.get(k)

Config().set("app.name", "Lumintora")
a = Config()
b = Config()
print("same instance: " + ("yes" if a is b else "no"))
print("app.name = " + b.get("app.name"))`,
    Go: `package main

import (
    "fmt"
    "sync"
)

type config struct{ values map[string]string }

var (
    instance *config
    once     sync.Once
)

// GetInstance builds the single instance exactly once (thread-safe).
func GetInstance() *config {
    once.Do(func() { instance = &config{values: map[string]string{}} })
    return instance
}

func (c *config) Set(k, v string) { c.values[k] = v }
func (c *config) Get(k string) string { return c.values[k] }

func main() {
    GetInstance().Set("app.name", "Lumintora")
    a := GetInstance()
    b := GetInstance()
    same := "no"
    if a == b {
        same = "yes"
    }
    fmt.Println("same instance: " + same)
    fmt.Println("app.name = " + b.Get("app.name"))
}`,
    TypeScript: `class Config {
    private static instance: Config | null = null;
    private values: Record<string, string> = {};
    private constructor() {}                 // no public constructor
    static getInstance(): Config {
        if (Config.instance === null) Config.instance = new Config();
        return Config.instance;
    }
    set(k: string, v: string): void { this.values[k] = v; }
    get(k: string): string { return this.values[k]; }
}

Config.getInstance().set("app.name", "Lumintora");
const a = Config.getInstance();
const b = Config.getInstance();
console.log("same instance: " + (a === b ? "yes" : "no"));
console.log("app.name = " + b.get("app.name"));`,
    'C++': `#include <iostream>
#include <map>
#include <string>
using namespace std;

class Config {
    map<string, string> values;
    Config() {}                              // no public constructor
public:
    Config(const Config&) = delete;
    Config& operator=(const Config&) = delete;
    // Meyers singleton: thread-safe, created on first use.
    static Config& getInstance() {
        static Config instance;
        return instance;
    }
    void set(const string& k, const string& v) { values[k] = v; }
    string get(const string& k) { return values[k]; }
};

int main() {
    Config::getInstance().set("app.name", "Lumintora");
    Config& a = Config::getInstance();
    Config& b = Config::getInstance();
    cout << "same instance: " << (&a == &b ? "yes" : "no") << "\\n";
    cout << "app.name = " << b.get("app.name") << "\\n";
}`,
  },
  output: `same instance: yes
app.name = Lumintora`,
}

const FACTORY_METHOD = {
  key: 'factory-method', title: 'Factory Method', tags: ['Creational', 'GoF'],
  summary: 'Let subclasses decide which concrete product to create.',
  minutes: 9, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'A **Factory Method** defines an interface for creating an object but defers the choice of concrete class to subclasses. The base class contains the workflow and calls an overridable `create...()` hook; each subclass supplies the product it wants.' },
      { p: 'It removes `new ConcreteClass()` from your business logic. The policy code works against the product interface; only the subclass knows the concrete type.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'A `Dialog` knows *how* to render a button but not *which* button. `HtmlDialog` and `WindowsDialog` override `createButton()`; the shared `render()` stays the same.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'A class must create objects but shouldn’t hard-code their concrete type.',
        'You want one workflow with a pluggable "what gets built" step.',
        'If you need whole *families* of related products, reach for Abstract Factory instead.',
      ]},
    ]},
  ],
  code: {
    Java: `interface Button { String render(); }

class HtmlButton implements Button {
    public String render() { return "<button>OK</button>"; }
}

class WindowsButton implements Button {
    public String render() { return "[OK]"; }
}

// Creator: owns the workflow, defers the product to subclasses.
abstract class Dialog {
    abstract Button createButton();          // the factory method
    String render() { return createButton().render(); }
}

class HtmlDialog extends Dialog {
    Button createButton() { return new HtmlButton(); }
}

class WindowsDialog extends Dialog {
    Button createButton() { return new WindowsButton(); }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new HtmlDialog().render());
        System.out.println(new WindowsDialog().render());
    }
}`,
    Python: `from abc import ABC, abstractmethod

class Button(ABC):
    @abstractmethod
    def render(self): ...

class HtmlButton(Button):
    def render(self): return "<button>OK</button>"

class WindowsButton(Button):
    def render(self): return "[OK]"

# Creator: owns the workflow, defers the product to subclasses.
class Dialog(ABC):
    @abstractmethod
    def create_button(self): ...             # the factory method
    def render(self):
        return self.create_button().render()

class HtmlDialog(Dialog):
    def create_button(self): return HtmlButton()

class WindowsDialog(Dialog):
    def create_button(self): return WindowsButton()

print(HtmlDialog().render())
print(WindowsDialog().render())`,
    Go: `package main

import "fmt"

type Button interface{ Render() string }

type HtmlButton struct{}

func (HtmlButton) Render() string { return "<button>OK</button>" }

type WindowsButton struct{}

func (WindowsButton) Render() string { return "[OK]" }

// Go has no inheritance; the "factory method" is a field holding the creator.
type Dialog struct{ CreateButton func() Button }

func (d Dialog) Render() string { return d.CreateButton().Render() }

func main() {
    html := Dialog{CreateButton: func() Button { return HtmlButton{} }}
    win := Dialog{CreateButton: func() Button { return WindowsButton{} }}
    fmt.Println(html.Render())
    fmt.Println(win.Render())
}`,
    TypeScript: `interface Button { render(): string }

class HtmlButton implements Button {
    render(): string { return "<button>OK</button>"; }
}

class WindowsButton implements Button {
    render(): string { return "[OK]"; }
}

// Creator: owns the workflow, defers the product to subclasses.
abstract class Dialog {
    abstract createButton(): Button;         // the factory method
    render(): string { return this.createButton().render(); }
}

class HtmlDialog extends Dialog {
    createButton(): Button { return new HtmlButton(); }
}

class WindowsDialog extends Dialog {
    createButton(): Button { return new WindowsButton(); }
}

console.log(new HtmlDialog().render());
console.log(new WindowsDialog().render());`,
    'C++': `#include <iostream>
#include <memory>
#include <string>
using namespace std;

struct Button { virtual string render() const = 0; virtual ~Button() = default; };

struct HtmlButton : Button {
    string render() const override { return "<button>OK</button>"; }
};

struct WindowsButton : Button {
    string render() const override { return "[OK]"; }
};

// Creator: owns the workflow, defers the product to subclasses.
struct Dialog {
    virtual unique_ptr<Button> createButton() const = 0;   // the factory method
    string render() const { return createButton()->render(); }
    virtual ~Dialog() = default;
};

struct HtmlDialog : Dialog {
    unique_ptr<Button> createButton() const override { return make_unique<HtmlButton>(); }
};

struct WindowsDialog : Dialog {
    unique_ptr<Button> createButton() const override { return make_unique<WindowsButton>(); }
};

int main() {
    cout << HtmlDialog().render() << "\\n";
    cout << WindowsDialog().render() << "\\n";
}`,
  },
  output: `<button>OK</button>
[OK]`,
}

const ABSTRACT_FACTORY = {
  key: 'abstract-factory', title: 'Abstract Factory', tags: ['Creational', 'GoF'],
  summary: 'Create whole families of related objects without naming their concrete classes.',
  minutes: 10, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'An **Abstract Factory** produces *families* of related products through one interface, so the products in a family always match. A `GUIFactory` makes a `Button` and a `Checkbox`; the Windows factory makes Windows versions of both, the Mac factory the Mac versions.' },
      { p: 'Client code talks only to the abstract factory and abstract products. Switching the whole family — a whole theme, a whole platform — is choosing which factory to inject, in one place.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'The `render()` client below never names `WinButton` or `MacCheckbox`. Hand it a factory and it produces a consistent family.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'You create several related products that must be used together (same theme / platform / vendor).',
        'You want to guarantee a family can’t be mixed (no Mac button beside a Windows checkbox).',
        'It’s Factory Method scaled up from one product to a family.',
      ]},
    ]},
  ],
  code: {
    Java: `interface Button   { String paint(); }
interface Checkbox { String paint(); }

class WinButton   implements Button   { public String paint() { return "WinButton"; } }
class WinCheckbox implements Checkbox { public String paint() { return "WinCheckbox"; } }
class MacButton   implements Button   { public String paint() { return "MacButton"; } }
class MacCheckbox implements Checkbox { public String paint() { return "MacCheckbox"; } }

// The abstract factory: one family of related products.
interface GUIFactory {
    Button createButton();
    Checkbox createCheckbox();
}

class WinFactory implements GUIFactory {
    public Button createButton()     { return new WinButton(); }
    public Checkbox createCheckbox() { return new WinCheckbox(); }
}

class MacFactory implements GUIFactory {
    public Button createButton()     { return new MacButton(); }
    public Checkbox createCheckbox() { return new MacCheckbox(); }
}

public class Main {
    // Client depends only on the abstractions.
    static void render(GUIFactory f) {
        System.out.println(f.createButton().paint() + " " + f.createCheckbox().paint());
    }
    public static void main(String[] args) {
        render(new WinFactory());
        render(new MacFactory());
    }
}`,
    Python: `from abc import ABC, abstractmethod

class Button(ABC):
    @abstractmethod
    def paint(self): ...
class Checkbox(ABC):
    @abstractmethod
    def paint(self): ...

class WinButton(Button):
    def paint(self): return "WinButton"
class WinCheckbox(Checkbox):
    def paint(self): return "WinCheckbox"
class MacButton(Button):
    def paint(self): return "MacButton"
class MacCheckbox(Checkbox):
    def paint(self): return "MacCheckbox"

# The abstract factory: one family of related products.
class GUIFactory(ABC):
    @abstractmethod
    def create_button(self): ...
    @abstractmethod
    def create_checkbox(self): ...

class WinFactory(GUIFactory):
    def create_button(self):   return WinButton()
    def create_checkbox(self): return WinCheckbox()

class MacFactory(GUIFactory):
    def create_button(self):   return MacButton()
    def create_checkbox(self): return MacCheckbox()

# Client depends only on the abstractions.
def render(f):
    print(f.create_button().paint() + " " + f.create_checkbox().paint())

render(WinFactory())
render(MacFactory())`,
    Go: `package main

import "fmt"

type Button interface{ Paint() string }
type Checkbox interface{ Paint() string }

type WinButton struct{}

func (WinButton) Paint() string { return "WinButton" }

type WinCheckbox struct{}

func (WinCheckbox) Paint() string { return "WinCheckbox" }

type MacButton struct{}

func (MacButton) Paint() string { return "MacButton" }

type MacCheckbox struct{}

func (MacCheckbox) Paint() string { return "MacCheckbox" }

// The abstract factory: one family of related products.
type GUIFactory interface {
    CreateButton() Button
    CreateCheckbox() Checkbox
}

type WinFactory struct{}

func (WinFactory) CreateButton() Button     { return WinButton{} }
func (WinFactory) CreateCheckbox() Checkbox { return WinCheckbox{} }

type MacFactory struct{}

func (MacFactory) CreateButton() Button     { return MacButton{} }
func (MacFactory) CreateCheckbox() Checkbox { return MacCheckbox{} }

// Client depends only on the abstractions.
func render(f GUIFactory) {
    fmt.Println(f.CreateButton().Paint() + " " + f.CreateCheckbox().Paint())
}

func main() {
    render(WinFactory{})
    render(MacFactory{})
}`,
    TypeScript: `interface Button   { paint(): string }
interface Checkbox { paint(): string }

class WinButton   implements Button   { paint(): string { return "WinButton"; } }
class WinCheckbox implements Checkbox { paint(): string { return "WinCheckbox"; } }
class MacButton   implements Button   { paint(): string { return "MacButton"; } }
class MacCheckbox implements Checkbox { paint(): string { return "MacCheckbox"; } }

// The abstract factory: one family of related products.
interface GUIFactory {
    createButton(): Button;
    createCheckbox(): Checkbox;
}

class WinFactory implements GUIFactory {
    createButton(): Button     { return new WinButton(); }
    createCheckbox(): Checkbox { return new WinCheckbox(); }
}

class MacFactory implements GUIFactory {
    createButton(): Button     { return new MacButton(); }
    createCheckbox(): Checkbox { return new MacCheckbox(); }
}

// Client depends only on the abstractions.
function render(f: GUIFactory): void {
    console.log(f.createButton().paint() + " " + f.createCheckbox().paint());
}

render(new WinFactory());
render(new MacFactory());`,
    'C++': `#include <iostream>
#include <memory>
#include <string>
using namespace std;

struct Button   { virtual string paint() const = 0; virtual ~Button() = default; };
struct Checkbox { virtual string paint() const = 0; virtual ~Checkbox() = default; };

struct WinButton   : Button   { string paint() const override { return "WinButton"; } };
struct WinCheckbox : Checkbox { string paint() const override { return "WinCheckbox"; } };
struct MacButton   : Button   { string paint() const override { return "MacButton"; } };
struct MacCheckbox : Checkbox { string paint() const override { return "MacCheckbox"; } };

// The abstract factory: one family of related products.
struct GUIFactory {
    virtual unique_ptr<Button>   createButton()   const = 0;
    virtual unique_ptr<Checkbox> createCheckbox() const = 0;
    virtual ~GUIFactory() = default;
};

struct WinFactory : GUIFactory {
    unique_ptr<Button>   createButton()   const override { return make_unique<WinButton>(); }
    unique_ptr<Checkbox> createCheckbox() const override { return make_unique<WinCheckbox>(); }
};

struct MacFactory : GUIFactory {
    unique_ptr<Button>   createButton()   const override { return make_unique<MacButton>(); }
    unique_ptr<Checkbox> createCheckbox() const override { return make_unique<MacCheckbox>(); }
};

// Client depends only on the abstractions.
void render(const GUIFactory& f) {
    cout << f.createButton()->paint() << " " << f.createCheckbox()->paint() << "\\n";
}

int main() {
    render(WinFactory());
    render(MacFactory());
}`,
  },
  output: `WinButton WinCheckbox
MacButton MacCheckbox`,
}

const BUILDER = {
  key: 'builder', title: 'Builder', tags: ['Creational', 'GoF'],
  summary: 'Construct a complex object step by step with a readable, fluent API.',
  minutes: 9, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'A **Builder** separates the construction of a complex object from its representation. Instead of a constructor with ten arguments (half of them optional, all of them positional), you chain readable, named steps and then `build()`.' },
      { p: 'It shines when an object has many optional parts, or must be assembled in stages, and when you want the finished object to be immutable.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'The `RequestBuilder` below assembles an HTTP request fluently. Required parts (method, URL) are set up front; optional headers are added in order; `build()` returns the finished request.' },
      { bad: 'new Request("GET", url, null, acceptHdr, null, authHdr, false, ...)  // what is arg #6?', good: 'new RequestBuilder("GET", url).header("Accept", json).header("Authorization", tok).build()' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'A constructor has many parameters, several optional, easy to mis-order.',
        'You want the built object immutable, assembled in clear named steps.',
        'Telescoping constructors (one per optional combination) are multiplying.',
      ]},
    ]},
  ],
  code: {
    Java: `import java.util.*;

final class Request {
    final String method, url;
    final List<String[]> headers;
    private Request(String method, String url, List<String[]> headers) {
        this.method = method; this.url = url; this.headers = headers;
    }
    String describe() {
        StringBuilder sb = new StringBuilder(method + " " + url);
        for (String[] h : headers) sb.append("\\n  " + h[0] + ": " + h[1]);
        return sb.toString();
    }

    static class Builder {
        private final String method, url;
        private final List<String[]> headers = new ArrayList<>();
        Builder(String method, String url) { this.method = method; this.url = url; }
        Builder header(String k, String v) { headers.add(new String[]{k, v}); return this; }
        Request build() { return new Request(method, url, headers); }
    }
}

public class Main {
    public static void main(String[] args) {
        Request r = new Request.Builder("GET", "https://api/users")
            .header("Accept", "application/json")
            .header("Authorization", "Bearer t0ken")
            .build();
        System.out.println(r.describe());
    }
}`,
    Python: `class Request:
    def __init__(self, method, url, headers):
        self.method, self.url, self.headers = method, url, headers
    def describe(self):
        lines = [self.method + " " + self.url]
        for k, v in self.headers:
            lines.append("  " + k + ": " + v)
        return "\\n".join(lines)

class RequestBuilder:
    def __init__(self, method, url):
        self.method, self.url, self.headers = method, url, []
    def header(self, k, v):
        self.headers.append((k, v))
        return self                          # fluent: return self
    def build(self):
        return Request(self.method, self.url, self.headers)

r = (RequestBuilder("GET", "https://api/users")
     .header("Accept", "application/json")
     .header("Authorization", "Bearer t0ken")
     .build())
print(r.describe())`,
    Go: `package main

import (
    "fmt"
    "strings"
)

type header struct{ k, v string }

type Request struct {
    method, url string
    headers     []header
}

func (r Request) Describe() string {
    lines := []string{r.method + " " + r.url}
    for _, h := range r.headers {
        lines = append(lines, "  "+h.k+": "+h.v)
    }
    return strings.Join(lines, "\\n")
}

type RequestBuilder struct {
    method, url string
    headers     []header
}

func NewRequestBuilder(method, url string) *RequestBuilder {
    return &RequestBuilder{method: method, url: url}
}
func (b *RequestBuilder) Header(k, v string) *RequestBuilder {
    b.headers = append(b.headers, header{k, v})
    return b                                 // fluent: return the builder
}
func (b *RequestBuilder) Build() Request {
    return Request{b.method, b.url, b.headers}
}

func main() {
    r := NewRequestBuilder("GET", "https://api/users").
        Header("Accept", "application/json").
        Header("Authorization", "Bearer t0ken").
        Build()
    fmt.Println(r.Describe())
}`,
    TypeScript: `interface Header { k: string; v: string }

class Request {
    method: string; url: string; headers: Header[];
    constructor(method: string, url: string, headers: Header[]) {
        this.method = method; this.url = url; this.headers = headers;
    }
    describe(): string {
        const lines = [this.method + " " + this.url];
        for (const h of this.headers) lines.push("  " + h.k + ": " + h.v);
        return lines.join("\\n");
    }
}

class RequestBuilder {
    private method: string; private url: string; private headers: Header[] = [];
    constructor(method: string, url: string) { this.method = method; this.url = url; }
    header(k: string, v: string): RequestBuilder {
        this.headers.push({ k: k, v: v });
        return this;                         // fluent: return this
    }
    build(): Request { return new Request(this.method, this.url, this.headers); }
}

const r = new RequestBuilder("GET", "https://api/users")
    .header("Accept", "application/json")
    .header("Authorization", "Bearer t0ken")
    .build();
console.log(r.describe());`,
    'C++': `#include <iostream>
#include <vector>
#include <string>
using namespace std;

struct Header { string k, v; };

class Request {
public:
    string method, url;
    vector<Header> headers;
    Request(string m, string u, vector<Header> h) : method(m), url(u), headers(h) {}
    string describe() const {
        string out = method + " " + url;
        for (auto& h : headers) out += "\\n  " + h.k + ": " + h.v;
        return out;
    }
};

class RequestBuilder {
    string method, url;
    vector<Header> headers;
public:
    RequestBuilder(string m, string u) : method(m), url(u) {}
    RequestBuilder& header(string k, string v) {
        headers.push_back({k, v});
        return *this;                        // fluent: return the builder
    }
    Request build() { return Request(method, url, headers); }
};

int main() {
    Request r = RequestBuilder("GET", "https://api/users")
        .header("Accept", "application/json")
        .header("Authorization", "Bearer t0ken")
        .build();
    cout << r.describe() << "\\n";
}`,
  },
  output: `GET https://api/users
  Accept: application/json
  Authorization: Bearer t0ken`,
}

const PROTOTYPE = {
  key: 'prototype', title: 'Prototype', tags: ['Creational', 'GoF'],
  summary: 'Create new objects by cloning an existing one instead of constructing from scratch.',
  minutes: 8, status: 'ready',
  sections: [
    { h: 'The idea', body: [
      { p: 'A **Prototype** creates new objects by **copying an existing instance** rather than instantiating a class directly. When a fully-configured object is expensive to build, or its exact class isn’t known up front, cloning a ready-made prototype is cheaper and simpler.' },
      { p: 'Each type knows how to copy itself (`clone()`), returning an independent object. The key requirement: changing the copy must not affect the original — mind deep vs shallow copies of nested state.' },
    ]},
    { h: 'Applying it', body: [
      { p: 'Below, a configured `Circle` is cloned; the clone’s colour is changed to blue while the original stays red — proof the copy is independent.' },
    ]},
    { h: 'When to reach for it', body: [
      { ul: [
        'Building a fresh object is costly, but you have a template already configured.',
        'You need copies whose exact class is decided at runtime.',
        'Watch for shallow copies: shared mutable sub-objects cause spooky action at a distance.',
      ]},
    ]},
  ],
  code: {
    Java: `interface Shape { Shape clone(); String describe(); }

class Circle implements Shape {
    int radius; String color;
    Circle(int radius, String color) { this.radius = radius; this.color = color; }
    public Shape clone() { return new Circle(radius, color); }   // independent copy
    public String describe() { return "Circle r=" + radius + " " + color; }
}

public class Main {
    public static void main(String[] args) {
        Circle original = new Circle(5, "red");
        Circle copy = (Circle) original.clone();
        copy.color = "blue";                 // mutate the clone only
        System.out.println("original: " + original.describe());
        System.out.println("clone: " + copy.describe());
    }
}`,
    Python: `import copy

class Circle:
    def __init__(self, radius, color):
        self.radius, self.color = radius, color
    def clone(self):
        return copy.deepcopy(self)           # independent copy
    def describe(self):
        return "Circle r=" + str(self.radius) + " " + self.color

original = Circle(5, "red")
clone = original.clone()
clone.color = "blue"                         # mutate the clone only
print("original: " + original.describe())
print("clone: " + clone.describe())`,
    Go: `package main

import "fmt"

type Shape interface {
    Clone() Shape
    Describe() string
}

type Circle struct {
    Radius int
    Color  string
}

func (c Circle) Clone() Shape { return Circle{c.Radius, c.Color} }   // value copy = independent
func (c Circle) Describe() string {
    return fmt.Sprintf("Circle r=%d %s", c.Radius, c.Color)
}

func main() {
    original := Circle{5, "red"}
    clone := original.Clone().(Circle)
    clone.Color = "blue"                     // mutate the clone only
    fmt.Println("original: " + original.Describe())
    fmt.Println("clone: " + clone.Describe())
}`,
    TypeScript: `interface Shape {
    clone(): Shape;
    describe(): string;
}

class Circle implements Shape {
    radius: number; color: string;
    constructor(radius: number, color: string) { this.radius = radius; this.color = color; }
    clone(): Shape { return new Circle(this.radius, this.color); }   // independent copy
    describe(): string { return "Circle r=" + this.radius + " " + this.color; }
}

const original = new Circle(5, "red");
const copy = original.clone() as Circle;
copy.color = "blue";                         // mutate the clone only
console.log("original: " + original.describe());
console.log("clone: " + copy.describe());`,
    'C++': `#include <iostream>
#include <memory>
#include <string>
using namespace std;

struct Shape {
    virtual unique_ptr<Shape> clone() const = 0;
    virtual string describe() const = 0;
    virtual ~Shape() = default;
};

struct Circle : Shape {
    int radius; string color;
    Circle(int radius, string color) : radius(radius), color(color) {}
    unique_ptr<Shape> clone() const override { return make_unique<Circle>(*this); }  // copy ctor
    string describe() const override { return "Circle r=" + to_string(radius) + " " + color; }
};

int main() {
    Circle original(5, "red");
    auto copy = original.clone();
    static_cast<Circle*>(copy.get())->color = "blue";   // mutate the clone only
    cout << "original: " << original.describe() << "\\n";
    cout << "clone: " << copy->describe() << "\\n";
}`,
  },
  output: `original: Circle r=5 red
clone: Circle r=5 blue`,
}

export const TOPICS = {
  oop: [
    { key: 'encapsulation',  title: 'Encapsulation',            summary: 'Bundle state with the behaviour that guards it; expose intent, hide representation.', minutes: 7, status: 'soon' },
    { key: 'abstraction',    title: 'Abstraction',              summary: 'Expose what an object does, hide how it does it.', minutes: 7, status: 'soon' },
    { key: 'inheritance',    title: 'Inheritance',              summary: 'Reuse and specialise — and when not to.', minutes: 7, status: 'soon' },
    { key: 'polymorphism',   title: 'Polymorphism',             summary: 'One interface, many behaviours chosen at runtime.', minutes: 8, status: 'soon' },
    { key: 'composition',    title: 'Composition over Inheritance', summary: 'Prefer has-a to is-a for flexible designs.', minutes: 8, status: 'soon' },
  ],
  solid: [SRP, OCP, LSP, ISP, DIP],
  creational: [SINGLETON, FACTORY_METHOD, ABSTRACT_FACTORY, BUILDER, PROTOTYPE],
  structural: [
    { key: 'adapter',   title: 'Adapter',   summary: 'Make an incompatible interface usable by wrapping it.', minutes: 8, status: 'soon' },
    { key: 'decorator', title: 'Decorator', summary: 'Add behaviour by wrapping, without touching the class.', minutes: 9, status: 'soon' },
    { key: 'facade',    title: 'Facade',    summary: 'One simple front door over a complex subsystem.', minutes: 7, status: 'soon' },
    { key: 'proxy',     title: 'Proxy',     summary: 'A stand-in that controls access to the real object.', minutes: 8, status: 'soon' },
    { key: 'composite', title: 'Composite', summary: 'Treat part-whole trees uniformly.', minutes: 9, status: 'soon' },
    { key: 'bridge',    title: 'Bridge',    summary: 'Split abstraction from implementation so both vary.', minutes: 9, status: 'soon' },
    { key: 'flyweight', title: 'Flyweight', summary: 'Share intrinsic state across many objects to save memory.', minutes: 8, status: 'soon' },
  ],
  behavioral: [
    { key: 'strategy',        title: 'Strategy',                summary: 'Swap interchangeable algorithms behind one interface.', minutes: 8, status: 'soon' },
    { key: 'observer',        title: 'Observer',                summary: 'Notify many dependents when a subject changes.', minutes: 9, status: 'soon' },
    { key: 'command',         title: 'Command',                 summary: 'Turn a request into an object — queue, log, undo.', minutes: 9, status: 'soon' },
    { key: 'state',           title: 'State',                   summary: 'Behaviour changes with internal state; no giant switch.', minutes: 9, status: 'soon' },
    { key: 'template-method', title: 'Template Method',         summary: 'Fix the skeleton of an algorithm, defer steps.', minutes: 8, status: 'soon' },
    { key: 'iterator',        title: 'Iterator',                summary: 'Traverse a collection without exposing its internals.', minutes: 7, status: 'soon' },
    { key: 'chain',           title: 'Chain of Responsibility', summary: 'Pass a request along handlers until one takes it.', minutes: 9, status: 'soon' },
    { key: 'mediator',        title: 'Mediator',                summary: 'Centralise many-to-many communication in one object.', minutes: 8, status: 'soon' },
    { key: 'memento',         title: 'Memento',                 summary: 'Capture and restore state without breaking encapsulation.', minutes: 8, status: 'soon' },
    { key: 'visitor',         title: 'Visitor',                 summary: 'Add operations to a type hierarchy without editing it.', minutes: 10, status: 'soon' },
  ],
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers (mirror lib/hld.js surface)
// ─────────────────────────────────────────────────────────────────────────────

export function findTopic(sectionKey, topicKey) {
  return (TOPICS[sectionKey] || []).find(t => t.key === topicKey) || null
}

export function topicCount() {
  return Object.values(TOPICS).reduce((n, list) => n + list.length, 0)
}

export function readyCount() {
  return Object.values(TOPICS).reduce((n, list) => n + list.filter(t => t.status === 'ready').length, 0)
}

export const FLAGSHIP = {
  title: 'Design a Rate Limiter',
  blurb: 'Model the classes, fields and relationships in a live class designer, then get a deterministic SOLID / object-modelling critique of your design.',
  target: 'Interactive class-design workspace',
}
