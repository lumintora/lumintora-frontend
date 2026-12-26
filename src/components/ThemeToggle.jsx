import { useState } from 'react'
import { Sun, Moon } from 'lucide-react'
import { getMode, toggleMode } from '../lib/themes'

// Flip dark/light. Icon reflects the mode you'll switch TO.
export default function ThemeToggle({ className = 'btn btn-ghost btn-sm' }) {
  const [mode, setModeState] = useState(getMode())
  const flip = () => setModeState(toggleMode())
  return (
    <button className={className} onClick={flip} aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
      {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
