"use client"

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useWebRTC } from "@/contexts/webrtc-context"
import { PhoneOff, Mic, MicOff, Video, VideoOff, Monitor, MonitorOff, Settings, Maximize2 } from "lucide-react"

export function CallModal() {
  const { state, endCall, toggleMute, toggleVideo, startScreenShare, stopScreenShare } = useWebRTC()
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (localVideoRef.current && state.localStream) {
      localVideoRef.current.srcObject = state.localStream
    }
  }, [state.localStream])

  useEffect(() => {
    if (remoteVideoRef.current && state.remoteStreams[0]) {
      remoteVideoRef.current.srcObject = state.remoteStreams[0]
    }
  }, [state.remoteStreams])

  if (!state.currentCall) return null

  const isVideoCall = state.currentCall.type === "video"
  const currentUser = state.currentCall.participants[0]
  const otherParticipants = state.currentCall.participants.slice(1)

  const formatCallDuration = () => {
    if (!state.currentCall?.startTime) return "00:00"
    const duration = Math.floor((Date.now() - state.currentCall.startTime.getTime()) / 1000)
    const minutes = Math.floor(duration / 60)
    const seconds = duration % 60
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  }

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] bg-card/95 backdrop-blur">
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Call Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant={state.currentCall.status === "connected" ? "default" : "secondary"}>
                  {state.currentCall.status === "connected" ? "Connected" : "Connecting..."}
                </Badge>
                {state.currentCall.status === "connected" && (
                  <span className="text-sm text-muted-foreground">{formatCallDuration()}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Video Area */}
            {isVideoCall && (
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                {/* Remote Video */}
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                  style={{ transform: "scaleX(-1)" }}
                />

                {/* Local Video (Picture-in-Picture) */}
                <div className="absolute top-4 right-4 w-32 h-24 bg-muted rounded-lg overflow-hidden border-2 border-background">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                    style={{ transform: "scaleX(-1)" }}
                  />
                </div>

                {/* Participant Info Overlay */}
                <div className="absolute bottom-4 left-4">
                  <div className="flex items-center gap-2 bg-black/50 rounded-lg px-3 py-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={otherParticipants[0]?.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{otherParticipants[0]?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="text-white text-sm font-medium">{otherParticipants[0]?.name}</span>
                    {otherParticipants[0]?.isMuted && <MicOff className="h-4 w-4 text-red-400" />}
                  </div>
                </div>
              </div>
            )}

            {/* Voice Call UI */}
            {!isVideoCall && (
              <div className="flex flex-col items-center space-y-6 py-12">
                <div className="flex items-center gap-6">
                  {otherParticipants.map((participant) => (
                    <div key={participant.id} className="text-center">
                      <Avatar className="h-24 w-24 mx-auto mb-3">
                        <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                        <AvatarFallback className="text-2xl">{participant.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <h3 className="font-medium">{participant.name}</h3>
                      <p className="text-sm text-muted-foreground">{participant.email}</p>
                      {participant.isMuted && (
                        <Badge variant="secondary" className="mt-2">
                          <MicOff className="h-3 w-3 mr-1" />
                          Muted
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Call Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant={currentUser?.isMuted ? "destructive" : "secondary"}
                size="lg"
                onClick={toggleMute}
                className="rounded-full h-12 w-12"
              >
                {currentUser?.isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>

              {isVideoCall && (
                <Button
                  variant={currentUser?.isVideoEnabled ? "secondary" : "destructive"}
                  size="lg"
                  onClick={toggleVideo}
                  className="rounded-full h-12 w-12"
                >
                  {currentUser?.isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                </Button>
              )}

              {isVideoCall && (
                <Button
                  variant={state.isScreenSharing ? "default" : "secondary"}
                  size="lg"
                  onClick={state.isScreenSharing ? stopScreenShare : startScreenShare}
                  className="rounded-full h-12 w-12"
                >
                  {state.isScreenSharing ? <MonitorOff className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
                </Button>
              )}

              <Button variant="destructive" size="lg" onClick={endCall} className="rounded-full h-12 w-12">
                <PhoneOff className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
