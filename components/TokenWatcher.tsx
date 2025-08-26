"use client"

import { useEffect, useState } from "react"

export default function TokenWatcher() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const checkTokenStatus = () => {
      const token = localStorage.getItem("token")
      const user = localStorage.getItem("user")

      // ❗ Token bị xóa nhưng user vẫn còn → xóa luôn user
      if (!token && user) {
        localStorage.removeItem("user")
        alert("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.")
        window.location.reload()
        return
      }

      // ✅ Nếu có token thì kiểm tra thời hạn
      if (token) {
        try {
          const payloadBase64 = token.split(".")[1]
          const payload = JSON.parse(atob(payloadBase64))
          const exp = payload.exp * 1000
          const now = Date.now()

          if (exp < now) {
            console.warn("🔒 Token hết hạn.")
            localStorage.removeItem("token")
            localStorage.removeItem("user")
            alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.")
            window.location.reload()
          }
        } catch (err) {
          console.error("❌ Token lỗi:", err)
          localStorage.removeItem("token")
          localStorage.removeItem("user")
          window.location.reload()
        }
      }
    }

    checkTokenStatus()
    const interval = setInterval(checkTokenStatus, 5000)
    return () => clearInterval(interval)
  }, [mounted])

  return null
}
