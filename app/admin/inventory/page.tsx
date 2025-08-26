"use client"

import { InventoryManagementContent } from "@/components/inventory-management-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function InventoryPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <InventoryManagementContent />
      </div>
    </div>
  )
}
