"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useWebRTC } from "@/contexts/webrtc-context"
import { Mic, Square, Play, Pause, Download, Trash2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface VoiceNotesProps {
  emailId: string
}

export function VoiceNotes({ emailId }: VoiceNotesProps) {
  const { state, startVoiceRecording, stopVoiceRecording } = useWebRTC()
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null)

  const emailVoiceNotes = state.voiceNotes.filter((note) => note.emailId === emailId)

  const handleStartRecording = () => {
    startVoiceRecording()
  }

  const handleStopRecording = () => {
    stopVoiceRecording(emailId)
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const handlePlayPause = (noteId: string) => {
    if (playingNoteId === noteId) {
      setPlayingNoteId(null)
    } else {
      setPlayingNoteId(noteId)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Voice Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Recording Controls */}
        <div className="space-y-3">
          {state.isRecording ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Recording...</span>
                </div>
                <span className="text-sm text-muted-foreground">{formatDuration(state.recordingDuration)}</span>
              </div>
              <Progress value={(state.recordingDuration % 60) * (100 / 60)} className="h-1" />
              <Button variant="destructive" size="sm" onClick={handleStopRecording} className="w-full">
                <Square className="h-4 w-4 mr-2" />
                Stop Recording
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={handleStartRecording} className="w-full bg-transparent">
              <Mic className="h-4 w-4 mr-2" />
              Record Voice Note
            </Button>
          )}
        </div>

        {/* Voice Notes List */}
        {emailVoiceNotes.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Recorded Notes ({emailVoiceNotes.length})</h4>
            <div className="space-y-2">
              {emailVoiceNotes.map((note) => (
                <div key={note.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePlayPause(note.id)}
                        className="h-8 w-8 rounded-full"
                      >
                        {playingNoteId === note.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <div>
                        <p className="text-sm font-medium">{formatDuration(note.duration)}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(note.timestamp, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {playingNoteId === note.id && (
                    <div className="mt-2">
                      <audio controls className="w-full h-8" src={note.audioUrl} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
