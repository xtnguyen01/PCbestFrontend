"use client"

import { AIChatbotHistoryContent } from "@/components/ai-chatbot-history-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function AIChatbotHistoryPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <AIChatbotHistoryContent />
      </div>
    </div>
  )
}
