import { useCallback, useEffect, useState } from 'react'
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  isDemoMode,
  setDemoMode,
} from '../services/apiClient'
import { authService } from '../services/authService'
import { AuthContext } from './context'

/**
 * Manages JWT session, active role, and Live API vs Offline Demo mode.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [token, setToken] = useState(() => getStoredToken())
  const [demoMode, setDemoModeState] = useState(() => isDemoMode())

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setToken(null)
    }
    window.addEventListener('relieflink:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('relieflink:unauthorized', handleUnauthorized)
  }, [])

  const login = useCallback(async (credentials) => {
    const session = await authService.login(credentials)
    setToken(session.token)
    setUser(session.user)
    return session
  }, [])

  const register = useCallback(async (payload) => {
    const session = await authService.register(payload)
    if (session.token && session.user) {
      setToken(session.token)
      setUser(session.user)
    }
    return session
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setToken(null)
    setUser(null)
  }, [])

  const toggleDemoMode = useCallback((enabled) => {
    setDemoMode(enabled)
    setDemoModeState(enabled)
    clearStoredSession()
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        demoMode,
        login,
        register,
        logout,
        toggleDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
