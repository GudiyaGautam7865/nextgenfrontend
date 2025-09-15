"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAI } from "@/contexts/ai-context"
import { Sparkles, Wand2, CheckCircle, AlertCircle } from "lucide-react"

interface SmartComposeAssistantProps {
  content: string
  onSuggestionApply: (suggestion: string) => void
}

export function SmartComposeAssistant({ content, onSuggestionApply }: SmartComposeAssistantProps) {
  const { state } = useAI()
  const [suggestions, setSuggestions] = useState<
    Array<{
      type: "grammar" | "tone" | "clarity" | "length"
      text: string
      suggestion: string
      confidence: number
    }>
  >([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const analyzeContent = async () => {
    if (!content.trim()) return

    setIsAnalyzing(true)
    // Simulate AI analysis
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const mockSuggestions = [
      {
        type: "grammar" as const,
        text: "Consider using 'I would appreciate' instead of 'I would like'",
        suggestion: content.replace("I would like", "I would appreciate"),
        confidence: 0.89,
      },
      {
        type: "tone" as const,
        text: "This message could sound more professional",
        suggestion: content + "\n\nBest regards,",
        confidence: 0.76,
      },
      {
        type: "clarity" as const,
        text: "Consider breaking this into shorter sentences",
        suggestion: content.replace(/\. /g, ".\n\n"),
        confidence: 0.82,
      },
    ]

    setSuggestions(mockSuggestions)
    setIsAnalyzing(false)
  }

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case "grammar":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "tone":
        return <Wand2 className="h-4 w-4 text-blue-500" />
      case "clarity":
        return <AlertCircle className="h-4 w-4 text-orange-500" />
      default:
        return <Sparkles className="h-4 w-4 text-purple-500" />
    }
  }

  return (
    <Card className="mt-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">AI Writing Assistant</span>
          </div>
          <Button variant="outline" size="sm" onClick={analyzeContent} disabled={isAnalyzing || !content.trim()}>
            {isAnalyzing ? "Analyzing..." : "Analyze"}
          </Button>
        </div>

        {suggestions.length > 0 && (
          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="border rounded-lg p-3">
                <div className="flex items-start gap-3">
                  {getSuggestionIcon(suggestion.type)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {suggestion.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(suggestion.confidence * 100)}% confidence
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{suggestion.text}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSuggestionApply(suggestion.suggestion)}
                      className="h-6 text-xs"
                    >
                      Apply Suggestion
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {suggestions.length === 0 && !isAnalyzing && (
          <p className="text-sm text-muted-foreground text-center py-4">
            Start typing to get AI-powered writing suggestions
          </p>
        )}
      </CardContent>
    </Card>
  )
}
