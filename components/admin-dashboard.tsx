"use client"

import type React from "react"

import { useState } from "react"
import { AppSidebar } from "./app-sidebar"

interface AdminDashboardProps {
  children: React.ReactNode
}

export function AdminDashboard({ children }: AdminDashboardProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <AppSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <div className={`transition-all duration-300 ${sidebarCollapsed ? "ml-16" : "ml-64"}`}>{children}</div>
    </div>
  )
}
