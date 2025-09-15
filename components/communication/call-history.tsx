"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useWebRTC } from "@/contexts/webrtc-context"
import { Phone, Video, Clock } from "lucide-react"
import { format } from "date-fns"

export function CallHistory() {
  const { state, startCall } = useWebRTC()

  const formatCallDuration = (duration: number) => {
    const minutes = Math.floor(duration / 60)
    const seconds = duration % 60
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const handleCallBack = (call: (typeof state.callHistory)[0]) => {
    const participants = call.participants.slice(1) // Remove self from participants
    startCall(call.type, participants)
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Call History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          {state.callHistory.length === 0 ? (
            <div className="text-center py-8">
              <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No call history yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.callHistory.map((call) => (
                <div key={call.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={call.participants[1]?.avatar || "/placeholder.svg"} />
                          <AvatarFallback>{call.participants[1]?.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-1">
                          {call.type === "video" ? (
                            <Video className="h-3 w-3 text-muted-foreground" />
                          ) : (
                            <Phone className="h-3 w-3 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="font-medium">{call.participants[1]?.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{format(call.startTime!, "MMM d, h:mm a")}</span>
                          {call.duration && <span>• {formatCallDuration(call.duration)}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={call.status === "ended" ? "secondary" : "default"} className="text-xs">
                        {call.status}
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={() => handleCallBack(call)}>
                        {call.type === "video" ? <Video className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
