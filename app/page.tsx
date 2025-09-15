"use client"

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"

import { AuthProvider, useAuth } from "@/contexts/auth-context"
import { EmailProvider } from "@/contexts/email-context"
import { AIProvider } from "@/contexts/ai-context"
import { WebRTCProvider } from "@/contexts/webrtc-context"
import { SecurityProvider } from "@/contexts/security-context"

import { LoginPage } from "@/components/auth/login-page"
import { MainLayout } from "@/components/layout/main-layout"
import { CallModal } from "@/components/communication/call-modal"
import { UnifiedInbox } from "@/components/email/unified-inbox"
import { RegisterPage } from "@/components/auth/register-page"
import { EmailComposer } from "@/components/email/email-composer"
import { EmailList } from "@/components/email/email-list"
import { SentEmailList } from "@/components/email/sent-email"
import UnifiedInboxLayout from "@/components/layout/unified-box-layout"
import EmailDetail from "@/components/email/email-detail"
import { SmartFolders } from "@/components/organization/smart-folders"

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { state } = useAuth()
  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default function Page() {
  return (
    <AuthProvider>
      <EmailProvider>
        <AIProvider>
          <WebRTCProvider>
            <SecurityProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Main Layout routes */}
                  {/* <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}> */}
                      <Route element={<MainLayout />}>
            
                    <Route path="/call" element={<CallModal/>} />
                     <Route path="/compose" element={<EmailComposer/>} />
                    <Route path="/settings" element={<div className="p-6">Settings Page</div>} />

                    <Route element={<UnifiedInboxLayout/>}>
                   
                     <Route path="/" element={<EmailList/>} />
                     <Route path="/sent" element={<SentEmailList/>} />
                     <Route path="/email/:emailId" element={<EmailDetail/>} />
                      <Route path="/smart-folders" element={<SmartFolders/>} />
                    
                  </Route>
                  </Route>
                </Routes>

              </BrowserRouter>
            </SecurityProvider>
          </WebRTCProvider>
        </AIProvider>
      </EmailProvider>
    </AuthProvider>
  )
}
