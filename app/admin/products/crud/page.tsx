"use client"

import { ProductCrudContent } from "@/components/product-crud-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function ProductCrudPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <ProductCrudContent />
      </div>
    </div>
  )
}
