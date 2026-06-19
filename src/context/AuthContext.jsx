import { createContext, useContext, useState, useCallback } from 'react'
import { loginApi } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem('makers_auth')
    return stored ? JSON.parse(stored) : null
  })

  const login = useCallback(async (email, password) => {
    const data = await loginApi(email, password)
    localStorage.setItem('makers_auth', JSON.stringify(data))
    setAuth(data)
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('makers_auth')
    setAuth(null)
  }, [])

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}