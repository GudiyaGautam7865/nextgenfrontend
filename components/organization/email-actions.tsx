"use client"

import { useState } from "react"
import {
  Archive,
  Trash2,
  Clock,
  Tag,
  Star,
  Flag,
  Forward,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Calendar,
  BellOff,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Email {
  id: string
  subject: string
  from: string
  labels: string[]
  isStarred: boolean
  isImportant: boolean
  isSnoozed: boolean
  snoozeUntil?: Date
}

interface EmailActionsProps {

  selectedEmails: string[]
  onAction: (action: string, emailIds: string[], data?: any) => void
}

export function EmailActions({ selectedEmails, onAction }: EmailActionsProps) {
  const [showSnoozeDialog, setShowSnoozeDialog] = useState(false)
  const [showLabelDialog, setShowLabelDialog] = useState(false)
  const [snoozeDate, setSnoozeDate] = useState("")
  const [snoozeTime, setSnoozeTime] = useState("")
  const [customLabel, setCustomLabel] = useState("")

  const selectedCount = selectedEmails.length
  const hasSelection = selectedCount > 0

  const availableLabels = [
    { name: "Important", color: "red" },
    { name: "Work", color: "blue" },
    { name: "Personal", color: "green" },
    { name: "Urgent", color: "orange" },
    { name: "Follow Up", color: "purple" },
    { name: "Waiting", color: "yellow" },
  ]

  const snoozeOptions = [
    { label: "Later today", value: "today_6pm" },
    { label: "Tomorrow", value: "tomorrow_9am" },
    { label: "This weekend", value: "saturday_9am" },
    { label: "Next week", value: "next_monday_9am" },
    { label: "Custom", value: "custom" },
  ]

  const handleSnooze = (option: string) => {
    if (option === "custom") {
      setShowSnoozeDialog(true)
      return
    }

    let snoozeUntil: Date
    const now = new Date()

    switch (option) {
      case "today_6pm":
        snoozeUntil = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0)
        break
      case "tomorrow_9am":
        snoozeUntil = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0)
        break
      case "saturday_9am":
        const daysUntilSaturday = (6 - now.getDay()) % 7 || 7
        snoozeUntil = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSaturday, 9, 0)
        break
      case "next_monday_9am":
        const daysUntilMonday = (8 - now.getDay()) % 7 || 7
        snoozeUntil = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilMonday, 9, 0)
        break
      default:
        return
    }

    onAction("snooze", selectedEmails, { snoozeUntil })
  }

  const handleCustomSnooze = () => {
    if (!snoozeDate || !snoozeTime) return

    const snoozeUntil = new Date(`${snoozeDate}T${snoozeTime}`)
    onAction("snooze", selectedEmails, { snoozeUntil })
    setShowSnoozeDialog(false)
    setSnoozeDate("")
    setSnoozeTime("")
  }

  const handleAddLabel = (labelName: string) => {
    onAction("add_label", selectedEmails, { label: labelName })
    setShowLabelDialog(false)
    setCustomLabel("")
  }

  return (
    <>
      <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
        {hasSelection && (
          <Badge variant="secondary" className="mr-2">
            {selectedCount} selected
          </Badge>
        )}

        {/* Quick Actions */}
        <Button variant="ghost" size="sm" disabled={!hasSelection} onClick={() => onAction("archive", selectedEmails)}>
          <Archive className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="sm" disabled={!hasSelection} onClick={() => onAction("delete", selectedEmails)}>
          <Trash2 className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="sm" disabled={!hasSelection} onClick={() => onAction("star", selectedEmails)}>
          <Star className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          disabled={!hasSelection}
          onClick={() => onAction("mark_important", selectedEmails)}
        >
          <Flag className="h-4 w-4" />
        </Button>

        {/* Snooze Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" disabled={!hasSelection}>
              <Clock className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {snoozeOptions.map((option) => (
              <DropdownMenuItem key={option.value} onClick={() => handleSnooze(option.value)}>
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Labels Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" disabled={!hasSelection}>
              <Tag className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {availableLabels.map((label) => (
              <DropdownMenuItem key={label.name} onClick={() => handleAddLabel(label.name)}>
                <div className={`w-3 h-3 rounded-full bg-${label.color}-500 mr-2`} />
                {label.name}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setShowLabelDialog(true)}>Create new label</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* More Actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" disabled={!hasSelection}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onAction("mark_read", selectedEmails)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark as read
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("mark_unread", selectedEmails)}>
              <XCircle className="h-4 w-4 mr-2" />
              Mark as unread
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onAction("mute", selectedEmails)}>
              <BellOff className="h-4 w-4 mr-2" />
              Mute conversation
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("create_event", selectedEmails)}>
              <Calendar className="h-4 w-4 mr-2" />
              Create event
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onAction("forward", selectedEmails)}>
              <Forward className="h-4 w-4 mr-2" />
              Forward
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Bulk Actions */}
        {hasSelection && (
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onAction("select_all", [])}>
              Select All
            </Button>
            <Button variant="outline" size="sm" onClick={() => onAction("clear_selection", [])}>
              Clear
            </Button>
          </div>
        )}
      </div>

      {/* Custom Snooze Dialog */}
      <Dialog open={showSnoozeDialog} onOpenChange={setShowSnoozeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Snooze until</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={snoozeDate} onChange={(e) => setSnoozeDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input type="time" value={snoozeTime} onChange={(e) => setSnoozeTime(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowSnoozeDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCustomSnooze} className="bg-red-600 hover:bg-red-700">
                Snooze
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom Label Dialog */}
      <Dialog open={showLabelDialog} onOpenChange={setShowLabelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create new label</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Label name</Label>
              <Input
                placeholder="Enter label name"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowLabelDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => handleAddLabel(customLabel)}
                disabled={!customLabel.trim()}
                className="bg-red-600 hover:bg-red-700"
              >
                Create
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
