"use client"

import { OrderManagementContent } from "@/components/order-management-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function OrdersPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <OrderManagementContent />
      </div>
    </div>
  )
}
