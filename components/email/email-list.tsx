"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useEmail } from "@/contexts/email-context"
import { formatDistanceToNow } from "date-fns"
import { Star, Paperclip, Archive, Trash2, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { Link } from "react-router-dom"
import { EmailActions } from "../organization/email-actions"



export function EmailList() {
  const { state, toggleStar, deleteEmail } = useEmail()
  const [selectedEmails, setSelectedEmails] = useState<string[]>([])

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEmails(state.emails.map((email) => email.id))
    } else {
      setSelectedEmails([])
    }
  }

  const handleSelectEmail = (emailId: string, checked: boolean) => {
    if (checked) {
      setSelectedEmails((prev) => [...prev, emailId])
    } else {
      setSelectedEmails((prev) => prev.filter((id) => id !== emailId))
    }
  }

  const filteredEmails = state.emails.filter((email) => {
    if (state.currentFolder === "Inbox") return true
    if (state.currentFolder === "Starred") return email.isStarred
    if (state.currentFolder === "Sent") return email.sender.email === "user@example.com"
    return true
  })

  const handleEmailAction = (action: string, emailIds: string[], data?: any) => {
    console.log("[v0] Email action:", { action, emailIds, data })
    // Implement email actions here
  }

  return (
    <div className="flex h-full flex-col border-r">
      <div className="border-b p-2 space-y-2">
      <EmailActions selectedEmails={selectedEmails} onAction={handleEmailAction} />
      </div>
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={selectedEmails.length === filteredEmails.length && filteredEmails.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm font-medium">
              {state.currentFolder} ({filteredEmails.length})
            </span>
          </div>
          {selectedEmails.length > 0 && (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm">
                <Archive className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="divide-y">
          {filteredEmails.map((email) => (
            <div
              key={email.id}
              className={cn(
                "flex items-center gap-3 p-4 hover:bg-muted/50 cursor-pointer transition-colors",
                
                !email.isRead && "bg-card",
              )}
              
            >
              <Checkbox
                checked={selectedEmails.includes(email.id)}
                onCheckedChange={(checked) => handleSelectEmail(email.id, checked as boolean)}
                onClick={(e) => e.stopPropagation()}
              />

              <Button
                variant="ghost"
                size="sm"
                className="p-0 h-auto"
                onClick={(e) => {
                  e.stopPropagation()
                  toggleStar(email.id)
                }}
              >
                <Star className={cn("h-4 w-4", email.isStarred && "fill-yellow-400 text-yellow-400")} />
              </Button>

              <Avatar className="h-8 w-8">
                <AvatarImage src={email.sender.avatar || "/placeholder.svg"} />
                <AvatarFallback>{email.sender.name.charAt(0)}</AvatarFallback>
              </Avatar>
            <Link to={`/email/${email.id}`} >
                
              <div className="flex-1 max-w-full min-w-0">
                <div className="flex items-center justify-between">
                  <p className={cn("text-sm truncate", !email.isRead && "font-semibold")}>{email.sender.name}</p>
                  <div className="flex items-center gap-2">
                    {email.hasAttachments && <Paperclip className="h-3 w-3 text-muted-foreground" />}
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(email.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <p className={cn("text-sm truncate", !email.isRead && "font-medium")}>{email.subject}</p>
                <p className="text-xs text-muted-foreground truncate mt-1">{email.body.substring(0, 100)}...</p>
                {email.labels.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {email.labels.map((label) => (
                      <Badge key={label} variant="secondary" className="text-xs">
                        {label}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              </Link>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
