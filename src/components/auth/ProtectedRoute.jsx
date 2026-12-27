import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { createAuthRedirectState } from '../../utils/authRedirect.js'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (!isAuthenticated) {
    const state = createAuthRedirectState(`${pathname}${search}${hash}`)
    return <Navigate to="/login" replace state={state} />
  }
  return children
}
