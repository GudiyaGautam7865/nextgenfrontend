"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { VoiceNotes } from "@/components/communication/voice-notes"
import { useEmail } from "@/contexts/email-context"
import { formatDistanceToNow, format } from "date-fns"
import { Reply, ReplyAll, Forward, Star, Archive, Trash2, MoreHorizontal, Download, Eye } from "lucide-react"
import { cn } from "@/lib/utils"

export function EmailViewer({ emailId }: { emailId?: string }) {
  const { state, toggleStar, deleteEmail } = useEmail()
  const email = state.emails.find((e) => e.id === emailId)

  if (!email) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <p>Email not found</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="border-b p-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm"><Reply className="h-4 w-4" />Reply</Button>
            <Button variant="ghost" size="sm"><ReplyAll className="h-4 w-4" />Reply All</Button>
            <Button variant="ghost" size="sm"><Forward className="h-4 w-4" />Forward</Button>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => toggleStar(email.id)}>
              <Star className={cn("h-4 w-4", email.isStarred && "fill-yellow-400 text-yellow-400")} />
            </Button>
            <Button variant="ghost" size="sm"><Archive className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => deleteEmail(email.id)}><Trash2 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
          </div>
        </div>
      </div>

      {/* Scrollable content - FIXED */}
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-balance">{email.subject}</h1>
              {email.labels.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {email.labels.map((label) => (
                    <Badge key={label} variant="secondary">
                      {label}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-start gap-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={email.sender.avatar || "/placeholder.svg"} />
                <AvatarFallback>{email.sender.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{email.sender.name}</p>
                    <p className="text-sm text-muted-foreground">{email.sender.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {format(email.timestamp, "MMM d, yyyy 'at' h:mm a")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(email.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-muted-foreground">To: {email.recipients.join(", ")}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{email.body}</div>
            </div>

            {email.attachments && email.attachments.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-medium mb-3">Attachments ({email.attachments.length})</h3>
                  <div className="space-y-2">
                    {email.attachments.map((attachment) => (
                      <div key={attachment.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                            <Eye className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{attachment.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(attachment.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <Separator />
            <VoiceNotes emailId={email.id} />
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}