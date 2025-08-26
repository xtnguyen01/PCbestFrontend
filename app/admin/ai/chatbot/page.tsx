"use client"

import { AIChatbotConfigContent } from "@/components/ai-chatbot-config-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function AIChatbotConfigPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <AIChatbotConfigContent />
      </div>
    </div>
  )
}
