import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './data/auth'
import AppLayout from './app/AppLayout'
import Login from './pages/Login'
import Overview from './pages/Overview'
import Metricas from './pages/Metricas'
import Home from './pages/Home'
import { GroupMenu } from './app/Launcher'
import UsersPage from './pages/users/UsersPage'
import UserDetailPage from './pages/users/UserDetailPage'
import Ai from './pages/Ai'
import System from './pages/System'
import AuditLog from './pages/AuditLog'
import FeatureFlags from './pages/FeatureFlags'
import Gyms from './pages/Gyms'
import Libro from './pages/Libro'
import Settings from './pages/Settings'

export default function App() {
  const { isAuthenticated, access, isOwner: owner } = useAuth()
  const isOwner = !access || owner

  if (!isAuthenticated) return <Login />

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Home />} />
          <Route path="/menu/:group" element={<GroupMenu />} />
          <Route path="/metricas" element={<Metricas />} />
          <Route path="/resumen" element={<Overview />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />
          <Route path="/gyms" element={<Navigate to="/gyms/negocios" replace />} />
          <Route path="/gyms/:tab" element={<Gyms />} />
          <Route path="/libro" element={isOwner ? <Libro /> : <Navigate to="/overview" replace />} />
          <Route path="/ai" element={<Ai />} />
          <Route path="/system" element={<System />} />
          <Route path="/audit-log" element={isOwner ? <AuditLog /> : <Navigate to="/overview" replace />} />
          <Route path="/flags" element={<FeatureFlags />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
