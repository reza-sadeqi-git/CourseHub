import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { getAuthDestination } from '../../utils/authRedirect.js'

export default function GuestRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  // This is also the single redirect after a successful Login or Signup.
  if (isAuthenticated) {
    const { to, state } = getAuthDestination(location.state)
    return <Navigate to={to} replace state={state} />
  }
  return children
}
