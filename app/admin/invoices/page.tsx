"use client"

import { InvoiceManagementContent } from "@/components/invoice-management-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function InvoicesPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <InvoiceManagementContent />
      </div>
    </div>
  )
}
