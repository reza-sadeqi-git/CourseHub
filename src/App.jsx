import { useEffect } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom'
import GuestRoute from './components/auth/GuestRoute.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import Footer from './components/common/Footer.jsx'
import Header from './components/common/Header.jsx'
import { useToast } from './components/common/Toast.jsx'
import { useAuth } from './context/AuthContext.jsx'
import Login from './pages/auth/Login.jsx'
import CourseDetails from './pages/CourseDetails.jsx'
import CourseReviews from './pages/CourseReviews.jsx'
import CourseSearch from './pages/CourseSearch.jsx'
import Home from './pages/Home.jsx'
import Signup from './pages/auth/Signup.jsx'
import Support from './pages/Support.jsx'
import UserProfile from './pages/UserProfile.jsx'

const PATHS = {
  home: '/',
  courses: '/courses',
  login: '/login',
  signup: '/signup',
  profile: '/profile',
}

function App() {
  const { currentUser, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const navigationType = useNavigationType()
  const { pathname, hash } = location

  useEffect(() => {
    if (navigationType === 'POP') return
    const section = hash && document.getElementById(hash.slice(1))
    if (section) section.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, navigationType])

  const activePage = Object.keys(PATHS).find((page) => PATHS[page] === location.pathname)

  const handleNavigate = (page) => {
    const isAuthPage = ['/login', '/signup'].includes(location.pathname)
    const keepState = isAuthPage && (page === 'login' || page === 'signup')
    navigate(PATHS[page], keepState ? { state: location.state } : undefined)
  }

  const handleLogout = () => {
    const result = logout()
    if (result.success) navigate('/')
    else showToast(result.error, 'error')
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header
        currentUser={currentUser}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        activePage={activePage}
      />
      <main className="flex-grow-1" data-page={activePage}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<CourseSearch />} />
          <Route path="/courses/:courseId" element={<CourseDetails />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <GuestRoute>
                <Signup />
              </GuestRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/support" element={<Support />} />
          <Route path="/reviews" element={<CourseReviews />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  )
}

export default App
