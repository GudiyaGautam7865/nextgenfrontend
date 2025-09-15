"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useEmail } from "@/contexts/email-context"
import { useAuth } from "@/contexts/auth-context"
import { Inbox, Send, FileText, Trash2, Star, Archive, Tag, Users, Calendar, Settings, Plus } from "lucide-react"
import { Link } from "react-router-dom"

const folders = [
  { name: "Inbox", icon: Inbox, count: 12,url:'/', color: "default" as const },
  { name: "Starred", icon: Star, count: 3,url:'/', color: "secondary" as const },
  { name: "Sent", icon: Send, count: 0, url:'/sent', color: "default" as const },
  { name: "Drafts", icon: FileText, count: 2,url:'/', color: "default" as const },
  { name: "Archive", icon: Archive, count: 0,url:'/', color: "default" as const },
  { name: "Spam", icon: Tag, count: 0,url:'/', color: "default" as const },
  { name: "Trash", icon: Trash2, count: 0,url:'/', color: "default" as const },
]

const labels = [
  { name: "Work", color: "bg-blue-500" },
  { name: "Personal", color: "bg-green-500" },
  { name: "Important", color: "bg-red-500" },
  { name: "Travel", color: "bg-purple-500" },
]

export function Sidebar() {
  const { state, setFolder } = useEmail()
  const { state: authState } = useAuth()

  return (
    <div className="flex h-full flex-col border-r bg-sidebar">
      <div className="p-4">
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-sidebar-foreground">Email Accounts</h3>
          {authState.user?.emailAccounts?.map((account) => (
            <div key={account.id} className="flex items-center gap-2 text-sm">
              <div className={`h-2 w-2 rounded-full ${account.isConnected ? "bg-green-500" : "bg-gray-400"}`} />
              <span className="truncate">{account.email}</span>
            </div>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {folders.map((folder) => {
            const Icon = folder.icon
            return (
              <Link to={folder.url}  key={folder.name}>
              <Button
               
                variant={state.currentFolder === folder.name ? "secondary" : "ghost"}
                className="w-full justify-start gap-2"
                onClick={() => setFolder(folder.name)}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1 text-left">{folder.name}</span>
                {folder.count > 0 && (
                  <Badge variant={folder.color} className="ml-auto">
                    {folder.count}
                  </Badge>
                )}
              </Button>
              </Link>
            )
          })}
        </div>

        <div className="mt-6 p-2">
          <div className="flex items-center justify-between px-2 py-1">
            <h3 className="text-sm font-medium text-sidebar-foreground">Labels</h3>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-1 mt-2">
            {labels.map((label) => (
              <Button key={label.name} variant="ghost" className="w-full justify-start gap-2">
                <div className={`h-3 w-3 rounded-full ${label.color}`} />
                <span className="text-sm">{label.name}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-6 p-2 space-y-1">
          <Button variant="ghost" className="w-full justify-start gap-2">
            <Users className="h-4 w-4" />
            Contacts
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2">
            <Calendar className="h-4 w-4" />
            Calendar
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </Button>
        </div>
      </ScrollArea>
    </div>
  )
}
