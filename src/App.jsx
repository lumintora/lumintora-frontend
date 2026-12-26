import { useLayoutEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { applyTheme } from './lib/themes'

// New product surfaces
import Landing from './pages/Landing'
import Overview from './pages/Overview'
import HldStudio from './pages/hld/HldStudio'
import HldTopic from './pages/hld/HldTopic'
import ArchitectureCanvas from './pages/hld/ArchitectureCanvas'
import CapacityCalculator from './pages/hld/CapacityCalculator'
import LldWorkshop from './pages/LldWorkshop'
import AiSystems from './pages/AiSystems'
import EngineeringLabs from './pages/EngineeringLabs'
import DesignArena from './pages/DesignArena'
import Progress from './pages/Progress'

// Preserved auth + legacy account surfaces
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import GoogleSuccess from './pages/GoogleSuccess'
import GoogleComplete from './pages/GoogleComplete'
import Verify from './pages/Verify'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import PathDetail from './pages/PathDetail'
import ModulePage from './pages/ModulePage'

// One cohesive engineering palette, re-asserted on every navigation.
function ThemeController() {
  const { pathname } = useLocation()
  useLayoutEffect(() => { applyTheme() }, [pathname])
  return null
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="center-screen"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/overview" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ThemeController />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ForgotPassword />} />
          <Route path="/auth/success" element={<GoogleSuccess />} />
          <Route path="/auth/complete" element={<GoogleComplete />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />

          {/* New engineering environment */}
          <Route path="/overview" element={<ProtectedRoute><Overview /></ProtectedRoute>} />
          <Route path="/hld" element={<ProtectedRoute><HldStudio /></ProtectedRoute>} />
          <Route path="/hld/canvas" element={<ProtectedRoute><ArchitectureCanvas /></ProtectedRoute>} />
          <Route path="/hld/calc" element={<ProtectedRoute><CapacityCalculator /></ProtectedRoute>} />
          <Route path="/hld/:section" element={<ProtectedRoute><HldTopic /></ProtectedRoute>} />
          <Route path="/hld/:section/:topic" element={<ProtectedRoute><HldTopic /></ProtectedRoute>} />
          <Route path="/lld" element={<ProtectedRoute><LldWorkshop /></ProtectedRoute>} />
          <Route path="/ai-systems" element={<ProtectedRoute><AiSystems /></ProtectedRoute>} />
          <Route path="/labs" element={<ProtectedRoute><EngineeringLabs /></ProtectedRoute>} />
          <Route path="/arena" element={<ProtectedRoute><DesignArena /></ProtectedRoute>} />
          <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />

          {/* Preserved legacy account + data (reachable, off primary nav) */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          <Route path="/paths/:pathId" element={<ProtectedRoute><PathDetail /></ProtectedRoute>} />
          <Route path="/modules/:moduleId" element={<ProtectedRoute><ModulePage /></ProtectedRoute>} />

          {/* Retired generic-learning routes → new home */}
          <Route path="/dashboard" element={<Navigate to="/overview" replace />} />
          <Route path="/start" element={<Navigate to="/overview" replace />} />
          <Route path="/system-design" element={<Navigate to="/hld/canvas" replace />} />
          <Route path="/playground" element={<Navigate to="/lld" replace />} />
          <Route path="/forge" element={<Navigate to="/overview" replace />} />
          <Route path="/hiring" element={<Navigate to="/arena" replace />} />
          <Route path="/debug" element={<Navigate to="/labs" replace />} />
          <Route path="/resume" element={<Navigate to="/overview" replace />} />
          <Route path="/paths/new" element={<Navigate to="/overview" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
