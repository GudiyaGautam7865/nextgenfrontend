"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAuth } from "@/contexts/auth-context"
import { useWebRTC } from "@/contexts/webrtc-context"
import { CallHistory } from "@/components/communication/call-history"
import { Search, Bell, Settings, LogOut, Mail, Phone, Video, Moon, Sun, History } from "lucide-react"
import { useTheme } from "next-themes"
import { Link } from "react-router-dom"




export function Header() {
  const { state, logout } = useAuth()
  const { startCall } = useWebRTC()
  const { theme, setTheme } = useTheme()
  const [searchQuery, setSearchQuery] = useState("")
  const [showCallHistory, setShowCallHistory] = useState(false)

  const handleStartVoiceCall = () => {
    // Mock participant for demo
    const mockParticipant = {
      id: "2",
      name: "John Doe",
      email: "john@example.com",
      avatar: "/placeholder.svg",
      isMuted: false,
      isVideoEnabled: false,
    }
    startCall("voice", [mockParticipant])
  }

  const handleStartVideoCall = () => {
    // Mock participant for demo
    const mockParticipant = {
      id: "2",
      name: "John Doe",
      email: "john@example.com",
      avatar: "/placeholder.svg",
      isMuted: false,
      isVideoEnabled: true,
    }
    startCall("video", [mockParticipant])
  }

  return (
    <>
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Mail className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">NextGen Email</h1>
            </div>
          </div>

          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search emails, contacts, or files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="default" className="gap-2">
              <Link to="/compose" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
                Compose
              </Link>
              
            </Button>

            <Button variant="ghost" size="icon" onClick={handleStartVoiceCall} title="Start Voice Call">
              <Phone className="h-4 w-4" />
            </Button>

            <Button variant="ghost" size="icon" onClick={handleStartVideoCall} title="Start Video Call">
              <Video className="h-4 w-4" />
            </Button>

            <Button variant="ghost" size="icon" onClick={() => setShowCallHistory(true)} title="Call History">
              <History className="h-4 w-4" />
            </Button>

            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs">
                3
              </Badge>
            </Button>

            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={state.user?.avatar || "/placeholder.svg"} alt={state.user?.name} />
                    <AvatarFallback>{state.user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Call History Dialog */}
      <Dialog open={showCallHistory} onOpenChange={setShowCallHistory}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Call History</DialogTitle>
          </DialogHeader>
          <CallHistory />
        </DialogContent>
      </Dialog>
    </>
  )
}
