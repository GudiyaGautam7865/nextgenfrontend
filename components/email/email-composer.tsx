



"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { SmartComposeAssistant } from "@/components/ai/smart-compose-assistant"
import { useSecurity } from "@/contexts/security-context"
import {
  X, Send, Paperclip, ImageIcon, Smile, Bold, Italic, Underline,
  Brain, Shield, Lock, ArrowBigLeft, Mic, Plus, Languages
} from "lucide-react"
import { Link } from "react-router-dom"

export function EmailComposer() {
  const [to, setTo] = useState("")
  const [cc, setCc] = useState("")
  const [bcc, setBcc] = useState("")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [showCc, setShowCc] = useState(false)
  const [showBcc, setShowBcc] = useState(false)
  const [showAIAssistant, setShowAIAssistant] = useState(false)
  const [encryptEmail, setEncryptEmail] = useState(false)
  const [listening, setListening] = useState(false)
  const { state: securityState, encryptContent } = useSecurity()

  // Fake SMS translation (replace later with real API)
  const translateText = async (text: string, targetLang: string = "hi") => {
    return `[${targetLang} SMS] ${text}`
  }

  // Send email
  const handleSend = async () => {
    let finalBody = body
    if (encryptEmail && securityState.settings.encryptionEnabled) {
      try {
        finalBody = await encryptContent(body)
      } catch (error) {
        console.error("Encryption failed:", error)
        return
      }
    }
    console.log("Sending email:", { to, cc, bcc, subject, body: finalBody, encrypted: encryptEmail })
  }

  // Reset form
  const handleNewCompose = () => {
    setTo("")
    setCc("")
    setBcc("")
    setSubject("")
    setBody("")
    setShowCc(false)
    setShowBcc(false)
    setEncryptEmail(false)
  }

  const handleSuggestionApply = (suggestion: string) => setBody(suggestion)

  // Sensitive content check
  const containsSensitiveContent = () => {
    const sensitiveKeywords = ["confidential", "secret", "password", "ssn", "credit card", "bank account"]
    const content = (subject + " " + body).toLowerCase()
    return sensitiveKeywords.some((keyword) => content.includes(keyword))
  }

  const shouldForceEncryption =
    securityState.settings.requireEncryptionForSensitive && containsSensitiveContent()

  // 🎤 Voice-to-Text handler (Replace mode)
  const handleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Sorry, your browser does not support speech recognition.")
      return
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = "en-US" // Hindi ke liye "hi-IN"
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setBody(transcript) // ✅ Replace mode: jo bola wahi message banega
    }

    recognition.start()
  }

  // 🎤 Voice-to-SMS Translate handler
  const handleVoiceToSMSTranslate = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Sorry, your browser does not support speech recognition.")
      return
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = "en-US"
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript
      const translated = await translateText(transcript, "hi")
      setBody(translated) // ✅ Replace mode for SMS translation too
    }

    recognition.start()
  }

  return (
    <div className="flex items-center justify-center w-full h-[calc(100vh-64px)]">
      <Card className="w-full flex flex-col h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center">
            <Link to={"/"}>
              <ArrowBigLeft />
            </Link>
            New Message
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={showAIAssistant ? "default" : "ghost"}
              size="sm"
              onClick={() => setShowAIAssistant(!showAIAssistant)}
            >
              <Brain className="h-4 w-4 mr-1" />
              AI Assistant
            </Button>
            <Button variant="outline" size="sm" onClick={handleNewCompose}>
              <Plus className="h-4 w-4 mr-1" />
              New
            </Button>
          </div>
        </CardHeader>

        {/* Content */}
        <CardContent className="flex-1 overflow-y-auto space-y-4 pr-2">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="to" className="w-12 text-sm">
                To
              </Label>
              <Input
                id="to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="Recipients"
                className="flex-1"
              />
              <div className="flex gap-1">
                {!showCc && (
                  <Button variant="ghost" size="sm" onClick={() => setShowCc(true)}>
                    Cc
                  </Button>
                )}
                {!showBcc && (
                  <Button variant="ghost" size="sm" onClick={() => setShowBcc(true)}>
                    Bcc
                  </Button>
                )}
              </div>
            </div>

            {showCc && (
              <div className="flex items-center gap-2">
                <Label htmlFor="cc" className="w-12 text-sm">
                  Cc
                </Label>
                <Input
                  id="cc"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="Carbon copy"
                  className="flex-1"
                />
                <Button variant="ghost" size="sm" onClick={() => setShowCc(false)}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {showBcc && (
              <div className="flex items-center gap-2">
                <Label htmlFor="bcc" className="w-12 text-sm">
                  Bcc
                </Label>
                <Input
                  id="bcc"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="Blind carbon copy"
                  className="flex-1"
                />
                <Button variant="ghost" size="sm" onClick={() => setShowBcc(false)}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Label htmlFor="subject" className="w-12 text-sm">
                Subject
              </Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
                className="flex-1"
              />
            </div>

            {/* Encryption Controls */}
            {securityState.settings.encryptionEnabled && (
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <Label htmlFor="encrypt">Encrypt this email</Label>
                  {shouldForceEncryption && (
                    <Badge variant="destructive" className="text-xs">
                      Required
                    </Badge>
                  )}
                </div>
                <Switch
                  id="encrypt"
                  checked={encryptEmail || shouldForceEncryption}
                  onCheckedChange={setEncryptEmail}
                  disabled={shouldForceEncryption}
                />
              </div>
            )}

            {containsSensitiveContent() &&
              !encryptEmail &&
              !shouldForceEncryption && (
                <div className="flex items-center gap-2 p-2 bg-orange-50 border border-orange-200 rounded-lg">
                  <Lock className="h-4 w-4 text-orange-600" />
                  <p className="text-sm text-orange-700">
                    This email may contain sensitive content. Consider enabling encryption.
                  </p>
                </div>
              )}
          </div>

          <div className="flex-1 flex flex-col">
            <div className="border-b pb-2 mb-2 flex items-center gap-1">
              <Button variant="ghost" size="sm">
                <Bold className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Italic className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Underline className="h-4 w-4" />
              </Button>
              <div className="w-px h-4 bg-border mx-2" />
              <Button variant="ghost" size="sm">
                <Paperclip className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <ImageIcon className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Smile className="h-4 w-4" />
              </Button>
              {/* Voice Input */}
              <Button
                variant={listening ? "default" : "ghost"}
                size="sm"
                onClick={handleVoiceInput}
              >
                <Mic className="h-4 w-4" />
                {listening ? "Listening..." : ""}
              </Button>
              {/* Voice → SMS Translate */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleVoiceToSMSTranslate}
              >
                <Languages className="h-4 w-4" />
                SMS Translate
              </Button>
            </div>

            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message..."
              className="flex-1 min-h-[200px] resize-none border-0 focus-visible:ring-0"
            />

            {showAIAssistant && (
              <SmartComposeAssistant
                content={body}
                onSuggestionApply={handleSuggestionApply}
              />
            )}
          </div>
        </CardContent>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleNewCompose}>
              <Plus className="h-4 w-4 mr-1" /> New
            </Button>
            <Badge variant="secondary" className="text-xs">
              AI Assistant {showAIAssistant ? "Active" : "Ready"}
            </Badge>
            {encryptEmail && (
              <Badge variant="default" className="text-xs">
                <Lock className="h-3 w-3 mr-1" /> Encrypted
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSend}
              className="gap-2"
              disabled={securityState.isEncrypting}
            >
              <Send className="h-4 w-4" />
              {securityState.isEncrypting ? "Encrypting..." : "Send"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
