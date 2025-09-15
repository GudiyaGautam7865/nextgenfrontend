"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSecurity } from "@/contexts/security-context"
import { Shield, Key, Plus, AlertTriangle } from "lucide-react"
import { format } from "date-fns"

export function EncryptionControls() {
  const { state, generateEncryptionKey, setActiveKey, updateSettings } = useSecurity()
  const [newKeyName, setNewKeyName] = useState("")
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<"AES-256" | "RSA-2048">("AES-256")
  const [showKeyGeneration, setShowKeyGeneration] = useState(false)

  const handleGenerateKey = async () => {
    if (!newKeyName.trim()) return

    await generateEncryptionKey(newKeyName, selectedAlgorithm)
    setNewKeyName("")
    setShowKeyGeneration(false)
  }

  const activeKey = state.encryptionKeys.find((key) => key.id === state.activeKeyId)

  return (
    <div className="space-y-6">
      {/* Encryption Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Encryption Status
          </CardTitle>
          <CardDescription>Manage email encryption settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Encryption</Label>
              <p className="text-sm text-muted-foreground">Encrypt sensitive emails automatically</p>
            </div>
            <Switch
              checked={state.settings.encryptionEnabled}
              onCheckedChange={(checked) => updateSettings({ encryptionEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Encryption for Sensitive Content</Label>
              <p className="text-sm text-muted-foreground">Force encryption for emails with sensitive keywords</p>
            </div>
            <Switch
              checked={state.settings.requireEncryptionForSensitive}
              onCheckedChange={(checked) => updateSettings({ requireEncryptionForSensitive: checked })}
            />
          </div>

          {activeKey && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Key className="h-4 w-4 text-primary" />
                <span className="font-medium">Active Encryption Key</span>
              </div>
              <div className="space-y-1 text-sm">
                <p>
                  <strong>Name:</strong> {activeKey.name}
                </p>
                <p>
                  <strong>Algorithm:</strong> {activeKey.algorithm}
                </p>
                <p>
                  <strong>Created:</strong> {format(activeKey.createdAt, "MMM d, yyyy")}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Encryption Keys */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Encryption Keys</CardTitle>
              <CardDescription>Manage your encryption keys</CardDescription>
            </div>
            <Button onClick={() => setShowKeyGeneration(!showKeyGeneration)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Key
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {showKeyGeneration && (
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="keyName">Key Name</Label>
                  <Input
                    id="keyName"
                    placeholder="e.g., Personal Key 2024"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Algorithm</Label>
                  <Select value={selectedAlgorithm} onValueChange={setSelectedAlgorithm}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AES-256">AES-256 (Recommended)</SelectItem>
                      <SelectItem value="RSA-2048">RSA-2048</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleGenerateKey} disabled={!newKeyName.trim()}>
                    Generate Key
                  </Button>
                  <Button variant="outline" onClick={() => setShowKeyGeneration(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <ScrollArea className="h-64">
            <div className="space-y-2">
              {state.encryptionKeys.length === 0 ? (
                <div className="text-center py-8">
                  <Key className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No encryption keys yet</p>
                </div>
              ) : (
                state.encryptionKeys.map((key) => (
                  <div
                    key={key.id}
                    className={`border rounded-lg p-3 ${key.id === state.activeKeyId ? "border-primary bg-primary/5" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{key.name}</h4>
                          {key.id === state.activeKeyId && <Badge variant="default">Active</Badge>}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span>{key.algorithm}</span>
                          <span>{format(key.createdAt, "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      {key.id !== state.activeKeyId && (
                        <Button variant="outline" size="sm" onClick={() => setActiveKey(key.id)}>
                          Activate
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Security Alerts */}
      {state.securityAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Security Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-32">
              <div className="space-y-2">
                {state.securityAlerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="flex items-start gap-3 p-2 border rounded">
                    <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm">{alert.message}</p>
                      <p className="text-xs text-muted-foreground">{format(alert.timestamp, "MMM d, h:mm a")}</p>
                    </div>
                    <Badge variant={alert.severity === "high" ? "destructive" : "secondary"} className="text-xs">
                      {alert.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
