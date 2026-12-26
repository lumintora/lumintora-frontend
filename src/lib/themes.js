// ════════════════════════════════════════════════════════════
//  Lumintora — single engineering-workspace palette.
//  The product renders in one cohesive graphite theme; applyTheme
//  re-asserts the accent family on :root so the forced ThemeController
//  stays in lock-step with index.css (no per-user recolouring).
// ════════════════════════════════════════════════════════════

const STORAGE_KEY = 'lumintora_theme'

export const THEMES = [
  {
    id: 'graphite',
    name: 'Graphite',
    blurb: 'Dark graphite with the Lumintora violet accent (#7140ff).',
    accent: '#7140ff', accentHover: '#5e2cf0', accent2: '#8b6bff', accentInk: '#b7a4ff',
  },
]

export const DEFAULT_THEME = 'graphite'
export const getTheme = () => THEMES[0]

// Apply the engineering palette. Values mirror :root in index.css so a route
// change can never reintroduce the old brutalist shadow or violet gradient.
export function applyTheme() {
  const t = THEMES[0]
  const root = document.documentElement
  const set = (k, v) => root.style.setProperty(k, v)

  set('--accent', t.accent)
  set('--accent-hover', t.accentHover)
  set('--accent-2', t.accent2)
  set('--accent-ink', t.accentInk)
  set('--accent-soft', 'rgba(113,64,255,0.14)')
  set('--accent-softer', 'rgba(113,64,255,0.08)')
  set('--accent-border', 'rgba(113,64,255,0.32)')
  set('--border-accent', 'rgba(113,64,255,0.36)')
  set('--accent-glow', 'rgba(113,64,255,0.30)')
  set('--grad', `linear-gradient(135deg, ${t.accent}, ${t.accent})`)
  set('--grad-deep', `linear-gradient(135deg, ${t.accentHover}, ${t.accentHover})`)
  set('--shadow-accent', '0 10px 34px -12px rgba(113,64,255,0.30)')

  root.setAttribute('data-theme', t.id)
  return t
}

export function saveTheme() { try { localStorage.setItem(STORAGE_KEY, DEFAULT_THEME) } catch {} ; return applyTheme() }
export function loadTheme() { return applyTheme() }
export const getSavedThemeId = () => DEFAULT_THEME
