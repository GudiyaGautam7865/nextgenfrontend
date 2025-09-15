"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useSecurity } from "@/contexts/security-context"
import { Camera, CheckCircle, XCircle, RotateCcw } from "lucide-react"

interface FaceRecognitionLoginProps {
  onSuccess: () => void
  onFallback: () => void
}

export function FaceRecognitionLogin({ onSuccess, onFallback }: FaceRecognitionLoginProps) {
  const { state, startFaceRecognition } = useSecurity()
  const [progress, setProgress] = useState(0)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (state.faceRecognitionStatus === "scanning") {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 2
        })
      }, 60)

      return () => clearInterval(interval)
    }
  }, [state.faceRecognitionStatus])

  useEffect(() => {
    if (state.faceRecognitionStatus === "success") {
      setTimeout(onSuccess, 1000)
    }
  }, [state.faceRecognitionStatus, onSuccess])

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (error) {
      console.error("Failed to start camera:", error)
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
  }

  const handleStartScan = async () => {
    setProgress(0)
    await startCamera()
    await startFaceRecognition()
  }

  const handleRetry = () => {
    setProgress(0)
    handleStartScan()
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Camera className="h-5 w-5" />
          Face Recognition
        </CardTitle>
        <CardDescription>Look at the camera to authenticate</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
          {stream ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: "scaleX(-1)" }}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Camera className="h-12 w-12 text-muted-foreground" />
            </div>
          )}

          {/* Scanning Overlay */}
          {state.faceRecognitionStatus === "scanning" && (
            <div className="absolute inset-0 border-4 border-primary rounded-lg animate-pulse">
              <div className="absolute inset-4 border-2 border-primary/50 rounded-lg" />
            </div>
          )}

          {/* Success Overlay */}
          {state.faceRecognitionStatus === "success" && (
            <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
          )}

          {/* Failed Overlay */}
          {state.faceRecognitionStatus === "failed" && (
            <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {state.faceRecognitionStatus === "scanning" && (
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-center text-muted-foreground">Scanning... {Math.round(progress)}%</p>
          </div>
        )}

        {/* Status Messages */}
        {state.faceRecognitionStatus === "success" && (
          <div className="text-center">
            <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-600">Authentication successful!</p>
          </div>
        )}

        {state.faceRecognitionStatus === "failed" && (
          <div className="text-center">
            <XCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-red-600">Authentication failed. Please try again.</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          {state.faceRecognitionStatus === "idle" && (
            <Button onClick={handleStartScan} className="w-full">
              Start Face Recognition
            </Button>
          )}

          {state.faceRecognitionStatus === "failed" && (
            <Button onClick={handleRetry} className="w-full bg-transparent" variant="outline">
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          )}

          <Button onClick={onFallback} variant="ghost" className="w-full">
            Use Password Instead
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
