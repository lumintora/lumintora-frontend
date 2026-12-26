# Lumintora — Design System

A premium engineering-workspace identity: dark graphite foundation, restrained
blue/violet accent, hairline borders, subtle directional depth, precise grid and
strong typographic hierarchy. Recognisable without the logo. No gradient hero,
no glassmorphism, no emoji navigation, no decorative noise, no fake data.

Tokens live in `src/index.css` (`:root`); application styles in `src/styles/app.css`.

## Color

| Role | Token | Value |
|---|---|---|
| Page floor | `--bg` | `#0a0c10` |
| Panel | `--bg-1` | `#0f1217` |
| Raised / card | `--bg-2` | `#14181f` |
| Input / hover well | `--bg-3` | `#1b2029` |
| Code / terminal | `--bg-ink` | `#07090c` |
| Text / muted / faint | `--text` / `--text-2` / `--text-3` | `#e9ecf3` / `#9aa4b6` / `#626c7e` |
| Accent (blue) | `--accent` | `#6e8bff` |
| Accent 2 (violet) | `--accent-2` | `#a98bff` |
| Accent ink (on dark) | `--accent-ink` | `#9fb2ff` |
| Signals | `--green` `--amber` `--rose` `--cyan` | `#3ecf8e` `#e3b341` `#ff6b6b` `#4ac2e0` |

Borders are light-on-dark hairlines: `--border` `rgba(255,255,255,0.08)`,
`--hairline` `rgba(255,255,255,0.055)`. The accent is used sparingly — for the
primary action, active nav and one highlight per view — never as a page wash.

## Type

- **UI / display:** Inter, tight tracking (`-0.02em` to `-0.035em` on headings).
- **Data, metrics, eyebrows, code:** JetBrains Mono — technical, monospaced.
- Eyebrows are mono, uppercase, `0.16em` tracking.

## Elevation & shape

Soft, directional shadows (`0 6px 24px -8px rgba(0,0,0,0.6)`) — never the old
brutalist hard offset. Radius scale: `5 / 7 / 10 / 14px`. A barely-there grid
texture on the page floor and the canvas reinforces the engineering feel.

## Components

`.btn` (primary / outline / ghost / sm / lg / block), `.card`, `.chip` (+ signal
variants), `.kbd`, `.stat`, `.pagehead`, `.meter`, the app shell (`.rail`,
`.topbar`, `.usermenu`), the architecture canvas (`.canvas`, `.node`, `.edge`),
the capacity calculator (`.calc`), and the auth split (`.auth`).

## Motion

Short, purposeful: `fadeIn`/`fadeUp` on view entry, a spring only for the mobile
nav drawer. No idle looping animation.

## Accessibility

`:focus-visible` rings on all interactive elements, `color-scheme: dark`, AA-aimed
contrast for text on every surface, full keyboard navigation, and a responsive
rail that collapses to a drawer under 860px.
