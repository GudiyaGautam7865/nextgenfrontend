"use client"

import axios from "axios"

// Helper to create axios instance with token support
const createApi = (baseURL: string) => {
  const api = axios.create({
    baseURL,
    timeout: 10000,
    headers: { "Content-Type": "application/json" },
  })

  // Add token automatically
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token")
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  // Handle global errors
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        window.location.href = "/login"
      }
      return Promise.reject(error)
    }
  )

  return api
}

// Your distributed backends
export const authApi = createApi(process.env.NEXT_PUBLIC_AUTH_URL || "http://localhost:8082/api")
export const emailApi = createApi(process.env.NEXT_PUBLIC_EMAIL_URL || "http://localhost:8001/api/email")
export const aiApi = createApi(process.env.NEXT_PUBLIC_AI_URL || "http://localhost:8002/api/ai")
