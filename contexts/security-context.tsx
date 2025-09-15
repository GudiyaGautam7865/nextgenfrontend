"use client"

import type React from "react"
import { createContext, useContext, useReducer } from "react"

interface EncryptionKey {
  id: string
  name: string
  algorithm: "AES-256" | "RSA-2048"
  createdAt: Date
  isActive: boolean
}

interface SecuritySettings {
  encryptionEnabled: boolean
  faceRecognitionEnabled: boolean
  twoFactorEnabled: boolean
  autoLockTimeout: number // minutes
  requireEncryptionForSensitive: boolean
  allowedDomains: string[]
}

interface SecurityState {
  encryptionKeys: EncryptionKey[]
  activeKeyId: string | null
  settings: SecuritySettings
  isEncrypting: boolean
  isDecrypting: boolean
  faceRecognitionStatus: "idle" | "scanning" | "success" | "failed"
  lastSecurityCheck: Date | null
  securityAlerts: SecurityAlert[]
  error: string | null
}

interface SecurityAlert {
  id: string
  type: "login_attempt" | "encryption_failed" | "suspicious_activity" | "key_expired"
  message: string
  timestamp: Date
  severity: "low" | "medium" | "high"
  isRead: boolean
}

type SecurityAction =
  | { type: "GENERATE_KEY_START" }
  | { type: "GENERATE_KEY_SUCCESS"; payload: EncryptionKey }
  | { type: "GENERATE_KEY_ERROR"; payload: string }
  | { type: "SET_ACTIVE_KEY"; payload: string }
  | { type: "UPDATE_SETTINGS"; payload: Partial<SecuritySettings> }
  | { type: "START_ENCRYPTION" }
  | { type: "ENCRYPTION_SUCCESS" }
  | { type: "ENCRYPTION_ERROR"; payload: string }
  | { type: "START_DECRYPTION" }
  | { type: "DECRYPTION_SUCCESS" }
  | { type: "DECRYPTION_ERROR"; payload: string }
  | { type: "START_FACE_SCAN" }
  | { type: "FACE_SCAN_SUCCESS" }
  | { type: "FACE_SCAN_FAILED" }
  | { type: "ADD_SECURITY_ALERT"; payload: SecurityAlert }
  | { type: "MARK_ALERT_READ"; payload: string }
  | { type: "CLEAR_ERROR" }

const initialState: SecurityState = {
  encryptionKeys: [],
  activeKeyId: null,
  settings: {
    encryptionEnabled: true,
    faceRecognitionEnabled: false,
    twoFactorEnabled: false,
    autoLockTimeout: 30,
    requireEncryptionForSensitive: true,
    allowedDomains: [],
  },
  isEncrypting: false,
  isDecrypting: false,
  faceRecognitionStatus: "idle",
  lastSecurityCheck: null,
  securityAlerts: [],
  error: null,
}

function securityReducer(state: SecurityState, action: SecurityAction): SecurityState {
  switch (action.type) {
    case "GENERATE_KEY_START":
      return { ...state, error: null }
    case "GENERATE_KEY_SUCCESS":
      return {
        ...state,
        encryptionKeys: [...state.encryptionKeys, action.payload],
        activeKeyId: action.payload.id,
      }
    case "GENERATE_KEY_ERROR":
      return { ...state, error: action.payload }
    case "SET_ACTIVE_KEY":
      return { ...state, activeKeyId: action.payload }
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } }
    case "START_ENCRYPTION":
      return { ...state, isEncrypting: true, error: null }
    case "ENCRYPTION_SUCCESS":
      return { ...state, isEncrypting: false }
    case "ENCRYPTION_ERROR":
      return { ...state, isEncrypting: false, error: action.payload }
    case "START_DECRYPTION":
      return { ...state, isDecrypting: true, error: null }
    case "DECRYPTION_SUCCESS":
      return { ...state, isDecrypting: false }
    case "DECRYPTION_ERROR":
      return { ...state, isDecrypting: false, error: action.payload }
    case "START_FACE_SCAN":
      return { ...state, faceRecognitionStatus: "scanning" }
    case "FACE_SCAN_SUCCESS":
      return { ...state, faceRecognitionStatus: "success", lastSecurityCheck: new Date() }
    case "FACE_SCAN_FAILED":
      return { ...state, faceRecognitionStatus: "failed" }
    case "ADD_SECURITY_ALERT":
      return { ...state, securityAlerts: [action.payload, ...state.securityAlerts] }
    case "MARK_ALERT_READ":
      return {
        ...state,
        securityAlerts: state.securityAlerts.map((alert) =>
          alert.id === action.payload ? { ...alert, isRead: true } : alert,
        ),
      }
    case "CLEAR_ERROR":
      return { ...state, error: null }
    default:
      return state
  }
}

const SecurityContext = createContext<{
  state: SecurityState
  generateEncryptionKey: (name: string, algorithm: "AES-256" | "RSA-2048") => Promise<void>
  setActiveKey: (keyId: string) => void
  updateSettings: (settings: Partial<SecuritySettings>) => void
  encryptContent: (content: string) => Promise<string>
  decryptContent: (encryptedContent: string) => Promise<string>
  startFaceRecognition: () => Promise<boolean>
  addSecurityAlert: (alert: Omit<SecurityAlert, "id" | "timestamp">) => void
  markAlertAsRead: (alertId: string) => void
} | null>(null)

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(securityReducer, initialState)

  const generateEncryptionKey = async (name: string, algorithm: "AES-256" | "RSA-2048") => {
    dispatch({ type: "GENERATE_KEY_START" })
    try {
      // Simulate key generation
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const newKey: EncryptionKey = {
        id: Date.now().toString(),
        name,
        algorithm,
        createdAt: new Date(),
        isActive: true,
      }

      dispatch({ type: "GENERATE_KEY_SUCCESS", payload: newKey })
    } catch (error) {
      dispatch({ type: "GENERATE_KEY_ERROR", payload: "Failed to generate encryption key" })
    }
  }

  const setActiveKey = (keyId: string) => {
    dispatch({ type: "SET_ACTIVE_KEY", payload: keyId })
  }

  const updateSettings = (settings: Partial<SecuritySettings>) => {
    dispatch({ type: "UPDATE_SETTINGS", payload: settings })
  }

  const encryptContent = async (content: string): Promise<string> => {
    dispatch({ type: "START_ENCRYPTION" })
    try {
      // Simulate encryption
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock encryption - in real app, use Web Crypto API
      const encrypted = btoa(content + ":encrypted:" + Date.now())
      dispatch({ type: "ENCRYPTION_SUCCESS" })
      return encrypted
    } catch (error) {
      dispatch({ type: "ENCRYPTION_ERROR", payload: "Encryption failed" })
      throw error
    }
  }

  const decryptContent = async (encryptedContent: string): Promise<string> => {
    dispatch({ type: "START_DECRYPTION" })
    try {
      // Simulate decryption
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock decryption
      const decoded = atob(encryptedContent)
      const content = decoded.split(":encrypted:")[0]
      dispatch({ type: "DECRYPTION_SUCCESS" })
      return content
    } catch (error) {
      dispatch({ type: "DECRYPTION_ERROR", payload: "Decryption failed" })
      throw error
    }
  }

  const startFaceRecognition = async (): Promise<boolean> => {
    dispatch({ type: "START_FACE_SCAN" })
    try {
      // Simulate face recognition
      await new Promise((resolve) => setTimeout(resolve, 3000))

      // Mock success (80% chance)
      const success = Math.random() > 0.2
      if (success) {
        dispatch({ type: "FACE_SCAN_SUCCESS" })
        return true
      } else {
        dispatch({ type: "FACE_SCAN_FAILED" })
        return false
      }
    } catch (error) {
      dispatch({ type: "FACE_SCAN_FAILED" })
      return false
    }
  }

  const addSecurityAlert = (alert: Omit<SecurityAlert, "id" | "timestamp">) => {
    const newAlert: SecurityAlert = {
      ...alert,
      id: Date.now().toString(),
      timestamp: new Date(),
    }
    dispatch({ type: "ADD_SECURITY_ALERT", payload: newAlert })
  }

  const markAlertAsRead = (alertId: string) => {
    dispatch({ type: "MARK_ALERT_READ", payload: alertId })
  }

  return (
    <SecurityContext.Provider
      value={{
        state,
        generateEncryptionKey,
        setActiveKey,
        updateSettings,
        encryptContent,
        decryptContent,
        startFaceRecognition,
        addSecurityAlert,
        markAlertAsRead,
      }}
    >
      {children}
    </SecurityContext.Provider>
  )
}

export function useSecurity() {
  const context = useContext(SecurityContext)
  if (!context) {
    throw new Error("useSecurity must be used within a SecurityProvider")
  }
  return context
}
