"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Shield, Mail, Smartphone, Key, CheckCircle } from "lucide-react"

type RecoveryStep = "email" | "verification" | "security_questions" | "new_password" | "complete"

export function SecurePasswordRecovery() {
  const [currentStep, setCurrentStep] = useState<RecoveryStep>("email")
  const [email, setEmail] = useState("")
  const [verificationCode, setVerificationCode] = useState("")
  const [securityAnswers, setSecurityAnswers] = useState({
    question1: "",
    question2: "",
  })
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const steps = [
    { id: "email", title: "Email Verification", icon: Mail },
    { id: "verification", title: "Code Verification", icon: Smartphone },
    { id: "security_questions", title: "Security Questions", icon: Shield },
    { id: "new_password", title: "New Password", icon: Key },
    { id: "complete", title: "Complete", icon: CheckCircle },
  ]

  const currentStepIndex = steps.findIndex((step) => step.id === currentStep)
  const progress = ((currentStepIndex + 1) / steps.length) * 100

  const handleEmailSubmit = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)
    setCurrentStep("verification")
  }

  const handleVerificationSubmit = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsLoading(false)
    setCurrentStep("security_questions")
  }

  const handleSecurityQuestionsSubmit = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsLoading(false)
    setCurrentStep("new_password")
  }

  const handlePasswordSubmit = async () => {
    if (newPassword !== confirmPassword) return
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)
    setCurrentStep("complete")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-muted flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Secure Password Recovery</CardTitle>
          <CardDescription>Follow the steps to securely reset your password</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Indicators */}
          <div className="flex justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = index === currentStepIndex
              const isCompleted = index < currentStepIndex
              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : isActive
                          ? "bg-primary/20 text-primary border-2 border-primary"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs mt-1 text-center">{step.title}</span>
                </div>
              )
            })}
          </div>

          {/* Step Content */}
          {currentStep === "email" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button onClick={handleEmailSubmit} disabled={!email || isLoading} className="w-full">
                {isLoading ? "Sending..." : "Send Verification Code"}
              </Button>
            </div>
          )}

          {currentStep === "verification" && (
            <div className="space-y-4">
              <div className="text-center">
                <Badge variant="secondary">Code sent to {email}</Badge>
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  maxLength={6}
                />
              </div>
              <Button
                onClick={handleVerificationSubmit}
                disabled={verificationCode.length !== 6 || isLoading}
                className="w-full"
              >
                {isLoading ? "Verifying..." : "Verify Code"}
              </Button>
            </div>
          )}

          {currentStep === "security_questions" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>What was the name of your first pet?</Label>
                <Input
                  placeholder="Your answer"
                  value={securityAnswers.question1}
                  onChange={(e) => setSecurityAnswers({ ...securityAnswers, question1: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>What city were you born in?</Label>
                <Input
                  placeholder="Your answer"
                  value={securityAnswers.question2}
                  onChange={(e) => setSecurityAnswers({ ...securityAnswers, question2: e.target.value })}
                />
              </div>
              <Button
                onClick={handleSecurityQuestionsSubmit}
                disabled={!securityAnswers.question1 || !securityAnswers.question2 || isLoading}
                className="w-full"
              >
                {isLoading ? "Verifying..." : "Continue"}
              </Button>
            </div>
          )}

          {currentStep === "new_password" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              {newPassword && confirmPassword && newPassword !== confirmPassword && (
                <p className="text-sm text-destructive">Passwords do not match</p>
              )}
              <Button
                onClick={handlePasswordSubmit}
                disabled={!newPassword || !confirmPassword || newPassword !== confirmPassword || isLoading}
                className="w-full"
              >
                {isLoading ? "Updating..." : "Update Password"}
              </Button>
            </div>
          )}

          {currentStep === "complete" && (
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <div>
                <h3 className="font-medium">Password Updated Successfully</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Your password has been securely updated. You can now sign in with your new password.
                </p>
              </div>
              <Button className="w-full">Return to Login</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
