import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './data/auth'
import AppLayout from './app/AppLayout'
import Login from './pages/Login'
import Overview from './pages/Overview'
import UsersPage from './pages/users/UsersPage'
import UserDetailPage from './pages/users/UserDetailPage'
import Analytics from './pages/Analytics'
import Engagement from './pages/Engagement'
import Monetization from './pages/Monetization'
import GCoins from './pages/GCoins'
import Ai from './pages/Ai'
import System from './pages/System'
import AuditLog from './pages/AuditLog'
import FeatureFlags from './pages/FeatureFlags'
import Gyms from './pages/Gyms'
import Settings from './pages/Settings'

// HashRouter a propósito: es una herramienta interna servida como estático en
// Vercel; el hash evita tener que configurar rewrites del servidor. Un refresh
// igual vuelve al login (el token vive solo en memoria), así que el deep-link
// funciona dentro de una sesión, no entre recargas.
export default function App() {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) return <Login />

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />
          <Route path="/gyms" element={<Gyms />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/engagement" element={<Engagement />} />
          <Route path="/monetization" element={<Monetization />} />
          <Route path="/gcoins" element={<GCoins />} />
          <Route path="/ai" element={<Ai />} />
          <Route path="/system" element={<System />} />
          <Route path="/audit-log" element={<AuditLog />} />
          <Route path="/flags" element={<FeatureFlags />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
