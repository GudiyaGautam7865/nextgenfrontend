"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface AuthState {
  user: any | null
  isLoading: boolean
}

interface AuthContextType {
  state: AuthState
  setUser: (user: any | null) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ✅ Safe initial state function
const getInitialState = (): AuthState => {
  if (typeof window === "undefined") {
    return { user: null, isLoading: true }
  }

  const storedUser = localStorage.getItem("user")
  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    isLoading: false,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(getInitialState)

  // ✅ Run only on client
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setState({ user: JSON.parse(storedUser), isLoading: false })
    } else {
      setState({ user: null, isLoading: false })
    }
  }, [])

  const setUser = (user: any | null) => {
    if (typeof window !== "undefined") {
      if (user) {
        localStorage.setItem("user", JSON.stringify(user))
      } else {
        localStorage.removeItem("user")
      }
    }
    setState((prev) => ({ ...prev, user }))
  }

  return (
    <AuthContext.Provider value={{ state, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
