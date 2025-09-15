"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAI } from "@/contexts/ai-context"
import { useEmail } from "@/contexts/email-context"
import { Brain, Sparkles, Calendar, CheckSquare, Users, Copy, ThumbsUp, ThumbsDown } from "lucide-react"

interface AIAssistantPanelProps {
  emailId?: string
}

export function AIAssistantPanel({ emailId }: AIAssistantPanelProps) {
  const { state: aiState, generateSummary, generateSmartReplies, extractEntities, setTone } = useAI()
  const { state: emailState } = useEmail()
  const [activeTab, setActiveTab] = useState("summary")

  const currentEmail = emailId ? emailState.emails.find((e) => e.id === emailId) : null
  const summary = emailId ? aiState.summaries[emailId] : null

  useEffect(() => {
    if (currentEmail && !summary) {
      generateSummary(currentEmail.id, currentEmail.body)
      extractEntities(currentEmail.body)
    }
  }, [currentEmail, summary])

  const handleGenerateReplies = () => {
    if (currentEmail) {
      generateSmartReplies(currentEmail.body, aiState.selectedTone)
    }
  }

  const handleCopyReply = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  if (!currentEmail) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            AI Assistant
          </CardTitle>
          <CardDescription>Select an email to see AI insights and suggestions</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI Assistant
        </CardTitle>
        <CardDescription>Smart insights and suggestions for your email</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="replies">Replies</TabsTrigger>
            <TabsTrigger value="entities">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              {summary ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Summary</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{summary.summary}</p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Key Points</h4>
                    <ul className="space-y-1">
                      {summary.keyPoints.map((point, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    <Badge variant={summary.sentiment === "positive" ? "default" : "secondary"}>
                      {summary.sentiment}
                    </Badge>
                    <Badge variant={summary.urgency === "high" ? "destructive" : "secondary"}>
                      {summary.urgency} priority
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-32">
                  <div className="text-center">
                    <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Generating summary...</p>
                  </div>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="replies" className="flex-1 overflow-hidden">
            <div className="space-y-4 h-full flex flex-col">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">Smart Replies</h4>
                  <Button variant="outline" size="sm" onClick={handleGenerateReplies} disabled={aiState.isGenerating}>
                    {aiState.isGenerating ? "Generating..." : "Refresh"}
                  </Button>
                </div>

                <div className="flex gap-1 mb-3">
                  {(["formal", "friendly", "concise"] as const).map((tone) => (
                    <Button
                      key={tone}
                      variant={aiState.selectedTone === tone ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTone(tone)}
                    >
                      {tone}
                    </Button>
                  ))}
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="space-y-3">
                  {aiState.smartReplies.map((reply) => (
                    <Card key={reply.id} className="p-3">
                      <div className="space-y-2">
                        <p className="text-sm leading-relaxed">{reply.text}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            {Math.round(reply.confidence * 100)}% confidence
                          </Badge>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => handleCopyReply(reply.text)}>
                              <Copy className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <ThumbsUp className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <ThumbsDown className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          <TabsContent value="entities" className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-4">
                <h4 className="font-medium">Extracted Information</h4>
                <div className="space-y-3">
                  {aiState.extractedEntities.map((entity, index) => (
                    <Card key={index} className="p-3">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {entity.type === "date" && <Calendar className="h-4 w-4 text-blue-500" />}
                          {entity.type === "task" && <CheckSquare className="h-4 w-4 text-green-500" />}
                          {entity.type === "contact" && <Users className="h-4 w-4 text-purple-500" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{entity.text}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {entity.type}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {Math.round(entity.confidence * 100)}% confidence
                            </span>
                          </div>
                          {entity.type === "date" && (
                            <Button variant="ghost" size="sm" className="mt-2 h-6 text-xs">
                              Add to Calendar
                            </Button>
                          )}
                          {entity.type === "task" && (
                            <Button variant="ghost" size="sm" className="mt-2 h-6 text-xs">
                              Create Task
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
