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
import LldStudio from './pages/lld/LldStudio'
import LldTopic from './pages/lld/LldTopic'
import LldWorkshop from './pages/lld/LldWorkshop'
import AiSystems from './pages/AiSystems'
import InterviewHome from './pages/interview/InterviewHome'
import InterviewQuestion from './pages/interview/InterviewQuestion'
import Blog from './pages/community/Blog'
import BlogView from './pages/community/BlogView'
import BlogEditor from './pages/community/BlogEditor'
import Hackathons from './pages/community/Hackathons'
import HackathonView from './pages/community/HackathonView'
import HackathonHost from './pages/community/HackathonHost'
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

          {/* Public learning surfaces — no sign-in required to learn or use the tools.
              These are also the SEO-indexed, prerendered routes (see scripts/prerender.mjs). */}
          <Route path="/hld" element={<HldStudio />} />
          <Route path="/hld/canvas" element={<ArchitectureCanvas />} />
          <Route path="/hld/calc" element={<CapacityCalculator />} />
          <Route path="/hld/:section" element={<HldTopic />} />
          <Route path="/hld/:section/:topic" element={<HldTopic />} />
          <Route path="/lld" element={<LldStudio />} />
          <Route path="/lld/workshop" element={<LldWorkshop />} />
          <Route path="/lld/:section" element={<LldTopic />} />
          <Route path="/lld/:section/:topic" element={<LldTopic />} />
          <Route path="/ai-systems" element={<AiSystems />} />
          <Route path="/interview" element={<InterviewHome />} />
          <Route path="/interview/:kind/:slug" element={<InterviewQuestion />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/new" element={<ProtectedRoute><BlogEditor /></ProtectedRoute>} />
          <Route path="/blog/:slug" element={<BlogView />} />
          <Route path="/hackathons" element={<Hackathons />} />
          <Route path="/hackathons/host" element={<ProtectedRoute><HackathonHost /></ProtectedRoute>} />
          <Route path="/hackathons/:slug" element={<HackathonView />} />

          {/* Account / stateful surfaces — sign-in required */}
          <Route path="/overview" element={<ProtectedRoute><Overview /></ProtectedRoute>} />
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
