// ════════════════════════════════════════════════════════════
//  Lumintora theme = one brand violet (#7140ff, from the logo),
//  rendered in a dark (default) or light mode. Mode is a single
//  attribute on <html>; all tokens live in index.css so a toggle
//  is just an attribute flip. Persisted across reloads.
// ════════════════════════════════════════════════════════════

const KEY = 'lumintora_mode'

export function getMode() {
  try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark' } catch { return 'dark' }
}

export function applyMode(mode) {
  const m = mode === 'light' ? 'light' : 'dark'
  const root = document.documentElement
  root.setAttribute('data-mode', m)
  root.style.colorScheme = m
  return m
}

export function setMode(mode) {
  try { localStorage.setItem(KEY, mode === 'light' ? 'light' : 'dark') } catch {}
  return applyMode(mode)
}

export function toggleMode() {
  return setMode(getMode() === 'dark' ? 'light' : 'dark')
}

// Apply the saved mode. Called once on mount and idempotently per route.
export function applyTheme() { return applyMode(getMode()) }

// Back-compat exports (unused UI relies on these names existing).
export const DEFAULT_THEME = 'graphite'
export const getSavedThemeId = () => 'graphite'
export const THEMES = [{ id: 'graphite', name: 'Graphite', accent: '#7140ff' }]
export const getTheme = () => THEMES[0]
export const saveTheme = () => applyTheme()
export const loadTheme = () => applyTheme()
