"use client"

import { ProductCategoriesContent } from "@/components/product-categories-content"
import { AppSidebar } from "@/components/app-sidebar"

export default function ProductCategoriesPage() {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={false} onToggle={() => {}} />
      <div className="flex-1 ml-64">
        <ProductCategoriesContent />
      </div>
    </div>
  )
}
