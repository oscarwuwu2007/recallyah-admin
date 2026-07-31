import { useAuth } from './data/auth'
import Login from './pages/Login'
import Usuarios from './pages/Usuarios'

export default function App() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Usuarios /> : <Login />
}
