import axios from 'axios'

const TOKEN_KEY = 'relieflink_jwt_token'
const USER_KEY = 'relieflink_user'
const DEMO_MODE_KEY = 'relieflink_demo_mode'

const rawBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const normalizedHost = rawBase.replace(/\/+$/, '')
export const API_BASE_URL = normalizedHost.endsWith('/api')
  ? normalizedHost
  : `${normalizedHost}/api`

export function isDemoMode() {
  const stored = localStorage.getItem(DEMO_MODE_KEY)
  if (stored !== null) return stored === 'true'
  return import.meta.env.VITE_DEFAULT_DEMO_MODE === 'true'
}

export function setDemoMode(enabled) {
  localStorage.setItem(DEMO_MODE_KEY, enabled ? 'true' : 'false')
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredSession(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isDemoMode()) {
      clearStoredSession()
      window.dispatchEvent(new CustomEvent('relieflink:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default apiClient
