"use client"

import type React from "react"
import { createContext, useContext, useReducer } from "react"

interface AISummary {
  emailId: string
  summary: string
  keyPoints: string[]
  sentiment: "positive" | "neutral" | "negative"
  urgency: "low" | "medium" | "high"
}

interface SmartReply {
  id: string
  text: string
  tone: "formal" | "friendly" | "concise"
  confidence: number
}

interface ExtractedEntity {
  type: "task" | "date" | "contact" | "location"
  text: string
  confidence: number
  metadata?: Record<string, any>
}

interface AIState {
  summaries: Record<string, AISummary>
  smartReplies: SmartReply[]
  extractedEntities: ExtractedEntity[]
  isGenerating: boolean
  error: string | null
  selectedTone: "formal" | "friendly" | "concise"
}

type AIAction =
  | { type: "GENERATE_START" }
  | { type: "GENERATE_SUMMARY_SUCCESS"; payload: AISummary }
  | { type: "GENERATE_REPLIES_SUCCESS"; payload: SmartReply[] }
  | { type: "EXTRACT_ENTITIES_SUCCESS"; payload: ExtractedEntity[] }
  | { type: "GENERATE_ERROR"; payload: string }
  | { type: "SET_TONE"; payload: "formal" | "friendly" | "concise" }
  | { type: "CLEAR_REPLIES" }

const initialState: AIState = {
  summaries: {},
  smartReplies: [],
  extractedEntities: [],
  isGenerating: false,
  error: null,
  selectedTone: "friendly",
}

function aiReducer(state: AIState, action: AIAction): AIState {
  switch (action.type) {
    case "GENERATE_START":
      return { ...state, isGenerating: true, error: null }
    case "GENERATE_SUMMARY_SUCCESS":
      return {
        ...state,
        summaries: { ...state.summaries, [action.payload.emailId]: action.payload },
        isGenerating: false,
      }
    case "GENERATE_REPLIES_SUCCESS":
      return { ...state, smartReplies: action.payload, isGenerating: false }
    case "EXTRACT_ENTITIES_SUCCESS":
      return { ...state, extractedEntities: action.payload, isGenerating: false }
    case "GENERATE_ERROR":
      return { ...state, isGenerating: false, error: action.payload }
    case "SET_TONE":
      return { ...state, selectedTone: action.payload }
    case "CLEAR_REPLIES":
      return { ...state, smartReplies: [] }
    default:
      return state
  }
}

const AIContext = createContext<{
  state: AIState
  generateSummary: (emailId: string, content: string) => Promise<void>
  generateSmartReplies: (emailContent: string, tone?: "formal" | "friendly" | "concise") => Promise<void>
  extractEntities: (content: string) => Promise<void>
  setTone: (tone: "formal" | "friendly" | "concise") => void
  clearReplies: () => void
} | null>(null)

export function AIProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(aiReducer, initialState)

  const generateSummary = async (emailId: string, content: string) => {
    dispatch({ type: "GENERATE_START" })
    try {
      // Simulate AI API call
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const mockSummary: AISummary = {
        emailId,
        summary: "This email discusses project updates and requests feedback on the latest deliverables.",
        keyPoints: [
          "Project milestone completed ahead of schedule",
          "Feedback requested by end of week",
          "Next meeting scheduled for Monday",
        ],
        sentiment: "positive",
        urgency: "medium",
      }

      dispatch({ type: "GENERATE_SUMMARY_SUCCESS", payload: mockSummary })
    } catch (error) {
      dispatch({ type: "GENERATE_ERROR", payload: "Failed to generate summary" })
    }
  }

  const generateSmartReplies = async (emailContent: string, tone: "formal" | "friendly" | "concise" = "friendly") => {
    dispatch({ type: "GENERATE_START" })
    try {
      // Simulate AI API call
      await new Promise((resolve) => setTimeout(resolve, 1500))

      const mockReplies: SmartReply[] = [
        {
          id: "1",
          text:
            tone === "formal"
              ? "Thank you for your email. I will review the information and provide feedback by the requested deadline."
              : tone === "concise"
                ? "Got it. Will review and respond by Friday."
                : "Thanks for the update! I'll take a look and get back to you soon.",
          tone,
          confidence: 0.95,
        },
        {
          id: "2",
          text:
            tone === "formal"
              ? "I acknowledge receipt of your message and will schedule time to discuss this matter further."
              : tone === "concise"
                ? "Received. Let's schedule a call."
                : "Sounds good! When would be a good time to chat about this?",
          tone,
          confidence: 0.87,
        },
        {
          id: "3",
          text:
            tone === "formal"
              ? "I appreciate you bringing this to my attention. I will investigate and respond accordingly."
              : tone === "concise"
                ? "Thanks. Looking into it."
                : "Thanks for letting me know! I'll look into this and get back to you.",
          tone,
          confidence: 0.82,
        },
      ]

      dispatch({ type: "GENERATE_REPLIES_SUCCESS", payload: mockReplies })
    } catch (error) {
      dispatch({ type: "GENERATE_ERROR", payload: "Failed to generate replies" })
    }
  }

  const extractEntities = async (content: string) => {
    dispatch({ type: "GENERATE_START" })
    try {
      // Simulate AI API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const mockEntities: ExtractedEntity[] = [
        {
          type: "date",
          text: "Monday at 2 PM",
          confidence: 0.92,
          metadata: { datetime: "2024-01-15T14:00:00Z" },
        },
        {
          type: "task",
          text: "Review project deliverables",
          confidence: 0.88,
          metadata: { priority: "medium" },
        },
        {
          type: "contact",
          text: "John Smith",
          confidence: 0.95,
          metadata: { email: "john.smith@company.com" },
        },
      ]

      dispatch({ type: "EXTRACT_ENTITIES_SUCCESS", payload: mockEntities })
    } catch (error) {
      dispatch({ type: "GENERATE_ERROR", payload: "Failed to extract entities" })
    }
  }

  const setTone = (tone: "formal" | "friendly" | "concise") => {
    dispatch({ type: "SET_TONE", payload: tone })
  }

  const clearReplies = () => {
    dispatch({ type: "CLEAR_REPLIES" })
  }

  return (
    <AIContext.Provider
      value={{
        state,
        generateSummary,
        generateSmartReplies,
        extractEntities,
        setTone,
        clearReplies,
      }}
    >
      {children}
    </AIContext.Provider>
  )
}

export function useAI() {
  const context = useContext(AIContext)
  if (!context) {
    throw new Error("useAI must be used within an AIProvider")
  }
  return context
}
