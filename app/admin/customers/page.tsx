"use client"

import { CustomerManagementContent } from "@/components/customer-management-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function CustomersPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <CustomerManagementContent />
      </div>
    </div>
  )
}
