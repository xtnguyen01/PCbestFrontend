"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Toaster } from "@/components/ui/toaster"


export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/admin/dashboard") // ✅ chuyển hướng đúng thư mục admin
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Đang chuyển hướng đến bảng điều khiển...</p>
        <Toaster />
      </div>
    </div>
  )
}
