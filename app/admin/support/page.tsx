"use client"

import { SupportManagementContent } from "@/components/support-management-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function SupportPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <SupportManagementContent />
      </div>
    </div>
  )
}
