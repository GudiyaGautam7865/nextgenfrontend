"use client"

import { authApi } from "@/lib/axios"
import type React from "react"
import { createContext, useContext, useReducer, useEffect } from "react"

interface Email {
  id: string
  subject: string
  sender: {
    name: string
    email: string
    avatar?: string
  }
  recipients: string[]
  body: string
  timestamp: Date
  isRead: boolean
  isStarred: boolean
  hasAttachments: boolean
  attachments?: Attachment[]
  labels: string[]
  threadId: string
  provider: "gmail" | "outlook" | "yahoo" | "custom"
}

interface Attachment {
  id: string
  name: string
  size: number
  type: string
  url: string
}

interface EmailState {
  emails: Email[]
  selectedEmail: Email | null
  selectedThread: Email[]
  folders: string[]
  currentFolder: string
  searchQuery: string
  isLoading: boolean
  error: string | null
}

type EmailAction =
  | { type: "LOAD_EMAILS_START" }
  | { type: "LOAD_EMAILS_SUCCESS"; payload: Email[] }
  | { type: "LOAD_EMAILS_ERROR"; payload: string }
  | { type: "SELECT_EMAIL"; payload: Email }
  | { type: "SELECT_THREAD"; payload: Email[] }
  | { type: "MARK_AS_READ"; payload: string }
  | { type: "TOGGLE_STAR"; payload: string }
  | { type: "SET_FOLDER"; payload: string }
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "DELETE_EMAIL"; payload: string }

const initialState: EmailState = {
  emails: [],
  selectedEmail: null,
  selectedThread: [],
  folders: ["Inbox", "Sent", "Drafts", "Spam", "Trash"],
  currentFolder: "Inbox",
  searchQuery: "",
  isLoading: false,
  error: null,
}

function emailReducer(state: EmailState, action: EmailAction): EmailState {
  switch (action.type) {
    case "LOAD_EMAILS_START":
      return { ...state, isLoading: true, error: null }
    case "LOAD_EMAILS_SUCCESS":
      return { ...state, emails: action.payload, isLoading: false }
    case "LOAD_EMAILS_ERROR":
      return { ...state, isLoading: false, error: action.payload }
    case "SELECT_EMAIL":
      return { ...state, selectedEmail: action.payload }
    case "SELECT_THREAD":
      return { ...state, selectedThread: action.payload }
    case "MARK_AS_READ":
      return {
        ...state,
        emails: state.emails.map((email) => (email.id === action.payload ? { ...email, isRead: true } : email)),
      }
    case "TOGGLE_STAR":
      return {
        ...state,
        emails: state.emails.map((email) =>
          email.id === action.payload ? { ...email, isStarred: !email.isStarred } : email,
        ),
      }
    case "SET_FOLDER":
      return { ...state, currentFolder: action.payload }
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload }
    case "DELETE_EMAIL":
      return {
        ...state,
        emails: state.emails.filter((email) => email.id !== action.payload),
      }
    default:
      return state
  }
}

const EmailContext = createContext<{
  state: EmailState
  loadEmails: () => Promise<void>
  selectEmail: (email: Email) => void
  markAsRead: (emailId: string) => void
  toggleStar: (emailId: string) => void
  setFolder: (folder: string) => void
  setSearchQuery: (query: string) => void
  deleteEmail: (emailId: string) => void
} | null>(null)

export function EmailProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(emailReducer, initialState)

const loadEmails = async () => {
  dispatch({ type: "LOAD_EMAILS_START" })
  try {
    // Call backend API to get emails
    // const res = await authApi.get("/emails")
    // console.log("Emails fetched:", res.data)
    // Assuming backend returns something like { success, data: Email[] }
    const emails: Email[] = [
  {
    id: "email_001",
    subject: "Meeting Reminder: Project Kickoff",
    sender: {
      name: "Alice Johnson",
      email: "alice.johnson@gmail.com",
      avatar: "https://randomuser.me/api/portraits/women/1.jpg"
    },
    recipients: ["bob.smith@outlook.com", "team@company.com"],
    body: "Hi team,\n\nJust a reminder that our project kickoff meeting is scheduled for tomorrow at 10 AM in the main conference room.\n\nBest,\nAlice",
    timestamp: new Date("2025-09-03T14:30:00Z"),
    isRead: false,
    isStarred: true,
    hasAttachments: false,
    labels: ["Work", "Meetings"],
    threadId: "thread_1001",
    provider: "gmail"
  },
  {
    id: "email_002",
    subject: "Invoice #23456 Attached",
    sender: {
      name: "Finance Dept",
      email: "finance@vendor.com"
    },
    recipients: ["you@company.com"],
    body: "Hello,\n\nPlease find attached the invoice for services rendered in August.\n\nRegards,\nFinance Team",
    timestamp: new Date("2025-09-01T09:00:00Z"),
    isRead: true,
    isStarred: false,
    hasAttachments: true,
    attachments: [
      {
        id: "attach_001",
        name: "invoice_23456.pdf",
        size: 1048576,
        type: "application/pdf",
        url: "https://example.com/invoices/invoice_23456.pdf"
      }
    ],
    labels: ["Finance", "Invoices"],
    threadId: "thread_1002",
    provider: "outlook"
  },
  {
    id: "email_003",
    subject: "Weekend BBQ Invitation 🍔",
    sender: {
      name: "Tom Baker",
      email: "tom_b@yahoo.com",
      avatar: "https://randomuser.me/api/portraits/men/3.jpg"
    },
    recipients: ["you@custommail.com"],
    body: "Hey!\n\nWe're having a BBQ at my place this Saturday afternoon. Bring your favorite side dish! Let me know if you can make it.\n\nCheers,\nTom",
    timestamp: new Date("2025-09-02T18:45:00Z"),
    isRead: false,
    isStarred: false,
    hasAttachments: false,
    labels: ["Personal"],
    threadId: "thread_1003",
    provider: "yahoo"
  },
  {
    id: "email_004",
    subject: "Monthly Report – August 2025",
    sender: {
      name: "Diana Evans",
      email: "diana@custommail.com",
      avatar: "https://randomuser.me/api/portraits/women/4.jpg"
    },
    recipients: ["you@company.com"],
    body: "Hello,\n\nPlease review the attached monthly report. Let me know if there are any questions or concerns.\n\nThanks,\nDiana",
    timestamp: new Date("2025-09-01T12:15:00Z"),
    isRead: true,
    isStarred: true,
    hasAttachments: true,
    attachments: [
      {
        id: "attach_002",
        name: "August_Report.xlsx",
        size: 2097152,
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        url: "https://example.com/reports/August_Report.xlsx"
      }
    ],
    labels: ["Reports", "Work"],
    threadId: "thread_1004",
    provider: "custom"
  }
]


    dispatch({ type: "LOAD_EMAILS_SUCCESS", payload: emails })
  } catch (error: any) {
    const message =
      error.response?.data?.message || "Failed to load emails"
    dispatch({ type: "LOAD_EMAILS_ERROR", payload: message })
  }
}

  const selectEmail = (email: Email) => {
    dispatch({ type: "SELECT_EMAIL", payload: email })
    if (!email.isRead) {
      markAsRead(email.id)
    }
  }

  const markAsRead = (emailId: string) => {
    dispatch({ type: "MARK_AS_READ", payload: emailId })
  }

  const toggleStar = (emailId: string) => {
    dispatch({ type: "TOGGLE_STAR", payload: emailId })
  }

  const setFolder = (folder: string) => {
    dispatch({ type: "SET_FOLDER", payload: folder })
  }

  const setSearchQuery = (query: string) => {
    dispatch({ type: "SET_SEARCH_QUERY", payload: query })
  }

  const deleteEmail = (emailId: string) => {
    dispatch({ type: "DELETE_EMAIL", payload: emailId })
  }

  useEffect(() => {
    loadEmails()
  }, [])

  return (
    <EmailContext.Provider
      value={{
        state,
        loadEmails,
        selectEmail,
        markAsRead,
        toggleStar,
        setFolder,
        setSearchQuery,
        deleteEmail,
      }}
    >
      {children}
    </EmailContext.Provider>
  )
}

export function useEmail() {
  const context = useContext(EmailContext)
  if (!context) {
    throw new Error("useEmail must be used within an EmailProvider")
  }
  return context
}
