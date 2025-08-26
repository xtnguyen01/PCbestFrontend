"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")

    if (!token) {
      router.replace("/")
      return
    }

    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/User/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Token không hợp lệ")

        const data = await res.json()
        if (data.role === "admin") {
          setAuthorized(true)
        } else {
          router.replace("/")
        }
      })
      .catch(() => router.replace("/"))
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Đang kiểm tra quyền truy cập...</p>
      </div>
    )
  }

  return authorized ? <>{children}</> : null
}
