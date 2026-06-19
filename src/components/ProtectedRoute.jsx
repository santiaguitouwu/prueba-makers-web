import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { auth } = useAuth()

  if (!auth) return <Navigate to="/login" replace />

  if (role && auth.role !== role) {
    const redirect = auth.role === 'ADMIN' ? '/admin' : '/dashboard'
    return <Navigate to={redirect} replace />
  }

  return children
}