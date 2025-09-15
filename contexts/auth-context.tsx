"use client"

import React, { createContext, useContext, useReducer, useEffect } from "react"
import { authApi } from "@/lib/axios" // your axios instance

interface User {
  id: string
  email: string
  name: string
  username?: string
  mobile?: string
  dob?: string
  gender?: string
  avatar?: string
  emailAccounts: EmailAccount[]
}

interface EmailAccount {
  id: string
  provider: "gmail" | "outlook" | "yahoo" | "custom"
  email: string
  isConnected: boolean
}

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
}

type AuthAction =
  | { type: "LOGIN_START" | "REGISTER_START" }
  | { type: "LOGIN_SUCCESS" | "REGISTER_SUCCESS"; payload: User }
  | { type: "LOGIN_ERROR" | "REGISTER_ERROR"; payload: string }
  | { type: "LOGOUT" }
  | { type: "UPDATE_USER"; payload: Partial<User> }

const getInitialState = (): AuthState => {
  const storedUser = localStorage.getItem("user")
  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    isLoading: false,
    isAuthenticated: !!storedUser,
    error: null,
  }
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "LOGIN_START":
    case "REGISTER_START":
      return { ...state, isLoading: true, error: null }

    case "LOGIN_SUCCESS":
    case "REGISTER_SUCCESS":
      return {
        ...state,
        user: action.payload,
        isLoading: false,
        isAuthenticated: true,
        error: null,
      }

    case "LOGIN_ERROR":
    case "REGISTER_ERROR":
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        error: action.payload,
      }

    case "LOGOUT":
      return { user: null, isLoading: false, isAuthenticated: false, error: null }

    case "UPDATE_USER":
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      }

    default:
      return state
  }
}

const AuthContext = createContext<{
  state: AuthState
  login: (email: string, password: string) => Promise<void>
  register: (
    data: Omit<User, "id" | "emailAccounts"> & { password: string; confirmPassword: string }
  ) => Promise<void>
  logout: () => void
  updateUser: (updates: Partial<User>) => void
} | null>(null)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, getInitialState())

  // Automatically attach JWT to axios
  useEffect(() => {
    const token = localStorage.getItem("accessToken")
    if (token) {
      authApi.defaults.headers.common["Authorization"] = `Bearer ${token}`
    }
  }, [])

  const login = async (email: string, password: string) => {
    dispatch({ type: "LOGIN_START" })
    try {
      const response = await authApi.post("/login", { email, password })
      const { accessToken, refreshToken, user } = response.data.data

      localStorage.setItem("accessToken", accessToken)
      localStorage.setItem("refreshToken", refreshToken)
      localStorage.setItem("user", JSON.stringify(user))

      authApi.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`

      dispatch({ type: "LOGIN_SUCCESS", payload: user })
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Login failed. Please try again."
      dispatch({ type: "LOGIN_ERROR", payload: message })
    }
  }

  const register = async (
    data: Omit<User, "id" | "emailAccounts"> & { password: string; confirmPassword: string }
  ) => {
    dispatch({ type: "REGISTER_START" })
    try {
      if (data.password !== data.confirmPassword) {
        throw new Error("Passwords do not match")
      }

      const res = await authApi.post("/register", {
        email: data.email,
        username: data.username,
        password: data.password,
      })

      const user = res.data.data
      localStorage.setItem("user", JSON.stringify(user))

      dispatch({ type: "REGISTER_SUCCESS", payload: user })
    } catch (error: any) {
      dispatch({
        type: "REGISTER_ERROR",
        payload: error.response?.data?.message || error.message || "Registration failed",
      })
    }
  }

  const logout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    delete authApi.defaults.headers.common["Authorization"]
    dispatch({ type: "LOGOUT" })
  }

  const updateUser = async (updates: Partial<User>) => {
  try {
    // Call backend API to update user
    const res = await authApi.put(`/users/${state.user?.id}`, updates)
    
    // Get updated user from response
    const updatedUser: User = res.data.data

    // Update localStorage
    localStorage.setItem("user", JSON.stringify(updatedUser))

    // Update context state
    dispatch({ type: "UPDATE_USER", payload: updatedUser })
  } catch (error: any) {
    console.error("Failed to update user:", error.response?.data?.message || error.message)
  }
}


  return (
    <AuthContext.Provider value={{ state, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
