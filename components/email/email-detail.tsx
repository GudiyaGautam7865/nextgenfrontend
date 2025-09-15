"use client"
import React from 'react'
import { useParams } from 'react-router-dom'
import { EmailViewer } from "@/components/email/email-viewer"
import { AIAssistantPanel } from "@/components/ai/ai-assistant-panel"
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"

const EmailDetail = () => {
  const { emailId } = useParams()

  return (
    // Must be full height
    <div className="h-full flex flex-col">
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel defaultSize={45} minSize={35} className="h-full">
          {emailId ? (
            <EmailViewer emailId={emailId} />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <div className="text-center">
                <h3 className="text-lg font-medium">No email selected</h3>
                <p className="text-sm">Choose an email from the list to view its contents</p>
              </div>
            </div>
          )}
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={30} minSize={25} maxSize={45}>
          <AIAssistantPanel emailId={emailId || undefined} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}


export default EmailDetail
