"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"
import { Outlet } from "react-router-dom"   // 👈 important

export function MainLayout() {

  return (
    <div className="h-screen flex flex-col">
      <Header/>
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={20} minSize={15} maxSize={25}>
            <Sidebar />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={80}>
            {/* Routed content will render here */}
            <Outlet />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      
    </div>
  )
}
