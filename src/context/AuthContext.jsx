import { createContext, useContext, useState } from 'react'
import { findUserByEmail, findUserById, getUsers, saveUsers } from '../data/dataService.js'
import { clearCurrentUserId, getCurrentUserId, setCurrentUserId } from '../data/storage.js'

const AuthContext = createContext(null)

function restoreSession() {
  try {
    const userId = getCurrentUserId()
    if (userId === null) return null
    const user = findUserById(userId)
    if (!user) clearCurrentUserId()
    return user
  } catch (error) {
    // Unreadable data: keep it untouched and continue as a guest.
    console.error(error)
    return null
  }
}

const storageFailure = (error, message) => {
  console.error(error)
  return { success: false, error: message }
}

function createUserId(users) {
  let id
  do {
    id = `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  } while (users.some((user) => user.id === id))
  return id
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(restoreSession)

  const signup = ({ firstName, lastName, phone, email, password }) => {
    let user
    try {
      if (findUserByEmail(email)) {
        return { success: false, field: 'email', error: 'This email is already registered.' }
      }
      const users = getUsers()
      user = {
        id: createUserId(users),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone,
        email: email.trim().toLowerCase(),
        password,
      }
      saveUsers([...users, user])
    } catch (error) {
      return storageFailure(error, 'Your account could not be saved. Please try again.')
    }

    try {
      setCurrentUserId(user.id)
    } catch (error) {
      return storageFailure(error, 'Your account was created, but sign-in failed. Try logging in.')
    }
    setCurrentUser(user)
    return { success: true, user }
  }

  const login = (email, password) => {
    try {
      const user = findUserByEmail(email)
      if (!user || user.password !== password) {
        return { success: false, error: 'Incorrect email or password.' }
      }
      setCurrentUserId(user.id)
      setCurrentUser(user)
      return { success: true, user }
    } catch (error) {
      return storageFailure(error, 'Login failed because saved data could not be accessed.')
    }
  }

  const logout = () => {
    try {
      clearCurrentUserId()
    } catch (error) {
      return storageFailure(error, 'Logout failed. Please try again.')
    }
    setCurrentUser(null)
    return { success: true }
  }

  const value = {
    currentUser,
    isAuthenticated: currentUser !== null,
    signup,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside an <AuthProvider>.')
  return context
}
