import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [approvalMessage, setApprovalMessage] = useState(null)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken')
      if (token) {
        try {
          const response = await api.get('/auth/me')
          setUser(response.data.user)
        } catch (error) {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    const { accessToken, refreshToken, user: userData, approvalMessage: msg } = response.data
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    setUser(userData)
    if (msg) {
      setApprovalMessage(msg)
    }
    return userData
  }

  const register = async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password })
    return response.data
  }

  const loginWithGoogle = async (googleData) => {
    const response = await api.post('/auth/google', googleData)
    const { accessToken, refreshToken, user: userData } = response.data
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    setUser(userData)
    return userData
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Ignore errors
    }
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setUser(null)
    setApprovalMessage(null)
  }

  const forgotPassword = async (email) => {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  }

  const resetPassword = async (token, password) => {
    const response = await api.post('/auth/reset-password', { token, password })
    return response.data
  }

  const refreshToken = async () => {
    const refreshTokenValue = localStorage.getItem('refreshToken')
    if (!refreshTokenValue) {
      throw new Error('No refresh token')
    }
    const response = await api.post('/auth/refresh', { refreshToken: refreshTokenValue })
    const { accessToken, refreshToken: newRefreshToken } = response.data
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', newRefreshToken)
    return accessToken
  }

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }))
  }

  const clearApprovalMessage = () => {
    setApprovalMessage(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      approvalMessage,
      login,
      register,
      loginWithGoogle,
      logout,
      forgotPassword,
      resetPassword,
      refreshToken,
      updateUser,
      clearApprovalMessage
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
