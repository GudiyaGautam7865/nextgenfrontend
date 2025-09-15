"use client"

import { useState } from "react"
import { Folder, FolderPlus, Settings, Star, Clock, Archive, Trash2, Tag, ArrowBigLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Link } from "react-router-dom"

interface SmartFolder {
  id: string
  name: string
  icon: string
  color: string
  rules: FolderRule[]
  emailCount: number
  isActive: boolean
}

interface FolderRule {
  field: "from" | "to" | "subject" | "body" | "label" | "attachment"
  operator: "contains" | "equals" | "starts_with" | "ends_with"
  value: string
}

export function SmartFolders() {
  const [folders, setFolders] = useState<SmartFolder[]>([
    {
      id: "1",
      name: "Important Clients",
      icon: "star",
      color: "red",
      rules: [
        { field: "from", operator: "contains", value: "@importantclient.com" },
        { field: "label", operator: "equals", value: "vip" },
      ],
      emailCount: 23,
      isActive: true,
    },
    {
      id: "2",
      name: "Project Updates",
      icon: "folder",
      color: "blue",
      rules: [
        { field: "subject", operator: "contains", value: "project" },
        { field: "subject", operator: "contains", value: "update" },
      ],
      emailCount: 45,
      isActive: true,
    },
    {
      id: "3",
      name: "Newsletters",
      icon: "archive",
      color: "green",
      rules: [
        { field: "from", operator: "contains", value: "newsletter" },
        { field: "subject", operator: "contains", value: "unsubscribe" },
      ],
      emailCount: 156,
      isActive: true,
    },
  ])

  const [newFolder, setNewFolder] = useState<Partial<SmartFolder>>({
    name: "",
    icon: "folder",
    color: "blue",
    rules: [],
    isActive: true,
  })

  const [newRule, setNewRule] = useState<FolderRule>({
    field: "from",
    operator: "contains",
    value: "",
  })

  const addRule = () => {
    if (!newRule.value.trim()) return

    setNewFolder((prev) => ({
      ...prev,
      rules: [...(prev.rules || []), newRule],
    }))

    setNewRule({
      field: "from",
      operator: "contains",
      value: "",
    })
  }

  const removeRule = (index: number) => {
    setNewFolder((prev) => ({
      ...prev,
      rules: prev.rules?.filter((_, i) => i !== index) || [],
    }))
  }

  const createFolder = () => {
    if (!newFolder.name?.trim()) return

    const folder: SmartFolder = {
      id: Date.now().toString(),
      name: newFolder.name,
      icon: newFolder.icon || "folder",
      color: newFolder.color || "blue",
      rules: newFolder.rules || [],
      emailCount: 0,
      isActive: true,
    }

    setFolders([...folders, folder])
    setNewFolder({
      name: "",
      icon: "folder",
      color: "blue",
      rules: [],
      isActive: true,
    })
  }

  const getIconComponent = (iconName: string) => {
    const icons = {
      folder: Folder,
      star: Star,
      clock: Clock,
      archive: Archive,
      trash: Trash2,
      tag: Tag,
    }
    const IconComponent = icons[iconName as keyof typeof icons] || Folder
    return <IconComponent className="h-4 w-4" />
  }

  const getColorClass = (color: string) => {
    const colors = {
      red: "text-red-600 bg-red-50 border-red-200",
      blue: "text-blue-600 bg-blue-50 border-blue-200",
      green: "text-green-600 bg-green-50 border-green-200",
      yellow: "text-yellow-600 bg-yellow-50 border-yellow-200",
      purple: "text-purple-600 bg-purple-50 border-purple-200",
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  return (
    <div className="border-b p-4  overflow-y-auto">
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-lg flex items-center font-semibold"><Link to={'/'}><ArrowBigLeft/></Link> Smart Folders</div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-red-600 hover:bg-red-700">
              <FolderPlus className="h-4 w-4 mr-2" />
              Create Folder
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Smart Folder</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Folder Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Folder Name</Label>
                  <Input
                    placeholder="Enter folder name"
                    value={newFolder.name || ""}
                    onChange={(e) => setNewFolder((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <Select
                    value={newFolder.icon}
                    onValueChange={(value) => setNewFolder((prev) => ({ ...prev, icon: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="folder">📁 Folder</SelectItem>
                      <SelectItem value="star">⭐ Star</SelectItem>
                      <SelectItem value="clock">🕐 Clock</SelectItem>
                      <SelectItem value="archive">📦 Archive</SelectItem>
                      <SelectItem value="tag">🏷️ Tag</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Color Selection */}
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {["red", "blue", "green", "yellow", "purple"].map((color) => (
                    <Button
                      key={color}
                      variant={newFolder.color === color ? "default" : "outline"}
                      size="sm"
                      className={`w-8 h-8 p-0 ${getColorClass(color)}`}
                      onClick={() => setNewFolder((prev) => ({ ...prev, color }))}
                    >
                      <div className={`w-4 h-4 rounded-full bg-${color}-500`} />
                    </Button>
                  ))}
                </div>
              </div>

              {/* Rules */}
              <div className="space-y-4">
                <Label>Rules (emails matching these criteria will be organized)</Label>

                {/* Add Rule Form */}
                <div className="grid grid-cols-4 gap-2">
                  <Select
                    value={newRule.field}
                    onValueChange={(value: FolderRule["field"]) => setNewRule((prev) => ({ ...prev, field: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="from">From</SelectItem>
                      <SelectItem value="to">To</SelectItem>
                      <SelectItem value="subject">Subject</SelectItem>
                      <SelectItem value="body">Body</SelectItem>
                      <SelectItem value="label">Label</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={newRule.operator}
                    onValueChange={(value: FolderRule["operator"]) =>
                      setNewRule((prev) => ({ ...prev, operator: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="contains">Contains</SelectItem>
                      <SelectItem value="equals">Equals</SelectItem>
                      <SelectItem value="starts_with">Starts with</SelectItem>
                      <SelectItem value="ends_with">Ends with</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    placeholder="Value"
                    value={newRule.value}
                    onChange={(e) => setNewRule((prev) => ({ ...prev, value: e.target.value }))}
                  />

                  <Button onClick={addRule} size="sm">
                    Add
                  </Button>
                </div>

                {/* Current Rules */}
                {newFolder.rules && newFolder.rules.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm">Current Rules:</Label>
                    {newFolder.rules.map((rule, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                        <span className="text-sm">
                          {rule.field} {rule.operator} "{rule.value}"
                        </span>
                        <Button variant="ghost" size="sm" onClick={() => removeRule(index)}>
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button onClick={createFolder} className="bg-red-600 hover:bg-red-700">
                  Create Folder
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Folders List */}
      <div className="grid gap-3">
        {folders.map((folder) => (
          <Card key={folder.id} className={`border-l-4 ${getColorClass(folder.color)}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded ${getColorClass(folder.color)}`}>{getIconComponent(folder.icon)}</div>
                  <div>
                    <h3 className="font-medium">{folder.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {folder.emailCount} emails • {folder.rules.length} rules
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{folder.emailCount}</Badge>
                  <Switch checked={folder.isActive} />
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Rules Preview */}
              <div className="mt-3 flex flex-wrap gap-1">
                {folder.rules.slice(0, 3).map((rule, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {rule.field}: {rule.value}
                  </Badge>
                ))}
                {folder.rules.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{folder.rules.length - 3} more
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
    </div>
  )
}
