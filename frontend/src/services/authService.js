import apiClient, {
  clearStoredSession,
  getStoredUser,
  isDemoMode,
  setStoredSession,
} from './apiClient'
import { demoStore } from './demoStore'

export const authService = {
  async login(credentials) {
    if (isDemoMode()) {
      const session = demoStore.login(credentials)
      setStoredSession(session.token, session.user)
      return session
    }
    const { data } = await apiClient.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    })
    const token = data.token || data.accessToken
    const user = data.user
    setStoredSession(token, user)
    return { token, user }
  },

  async register(payload) {
    if (isDemoMode()) {
      const session = demoStore.register(payload)
      setStoredSession(session.token, session.user)
      return session
    }
    const { data } = await apiClient.post('/auth/register', payload)
    const token = data.token || data.accessToken
    const user = data.user
    if (token && user) {
      setStoredSession(token, user)
    }
    return { token, user }
  },

  async getCurrentUser() {
    if (isDemoMode()) {
      return getStoredUser()
    }
    const { data } = await apiClient.get('/auth/me')
    return data
  },

  logout() {
    clearStoredSession()
  },
}
