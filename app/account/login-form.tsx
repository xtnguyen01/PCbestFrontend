"use client"

import type React from "react"
import { useState } from "react"
import { toast } from "react-toastify"

interface LoginFormProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToRegister: () => void
  onLoginSuccess: (userData: { username: string; email: string }) => void
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || ""
const GUEST_KEY = "guest_cart"

// ===== Merge guest cart into account (call AFTER login) =====
async function mergeGuestCartIfAny() {
  const token = localStorage.getItem("token") || ""
  if (!token) return

  const raw = localStorage.getItem(GUEST_KEY)
  if (!raw) return

  let arr: { productId: number; quantity: number }[] = []
  try { arr = JSON.parse(raw) } catch { arr = [] }
  if (arr.length === 0) return

  // Gộp trùng productId để payload sạch
  const agg: Record<number, number> = {}
  for (const i of arr) {
    if (i?.productId > 0 && i?.quantity > 0) {
      agg[i.productId] = (agg[i.productId] || 0) + i.quantity
    }
  }
  const payload = Object.entries(agg).map(([pid, q]) => ({ productId: Number(pid), quantity: q as number }))

  try {
    const res = await fetch(`${API_BASE}/api/Cart/merge`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(await res.text().catch(() => "Merge failed"))
    localStorage.removeItem(GUEST_KEY) // chuyển xong thì xóa local
    toast.success("Đã đồng bộ giỏ hàng vào tài khoản!")
  } catch (err) {
    // Không xoá guest_cart để còn thử lại lần sau
    console.error(err)
    toast.warn("Đăng nhập OK nhưng đồng bộ giỏ hàng chưa thành công. Sẽ tự thử lại lần sau.")
  }
}

export default function LoginForm({ isOpen, onClose, onSwitchToRegister, onLoginSuccess }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      const res = await fetch(`${API_BASE}/api/User/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userNameOrEmail: email, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.message || "Tài khoản hoặc mật khẩu không đúng!")
        return
      }

      // ✅ Lưu user + token
      const userData = {
        userid: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
      }
      localStorage.setItem("user", JSON.stringify(userData))
      localStorage.setItem("token", data.token)

      // ✅ GỌI MERGE GIỎ KHÁCH → TÀI KHOẢN
      await mergeGuestCartIfAny()

      toast.success("Đăng nhập thành công!")
      onLoginSuccess(userData)
      onClose()
      setEmail("")
      setPassword("")

      // ✅ Điều hướng theo role
      if (data.role === "admin") {
        window.location.href = "/admin"
      } else {
        window.location.href = "/"
      }
    } catch {
      setError("Sai tên đăng nhập hoặc mật khẩu!")
    }
  }

  const togglePassword = () => setShowPassword(!showPassword)
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-600 text-2xl hover:text-gray-800">
          <i className="fas fa-times"></i>
        </button>
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-8">ĐĂNG NHẬP</h1>

        {error && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="loginEmail" className="block text-sm font-medium text-gray-700 mb-1">
              Email hoặc tên đăng nhập
            </label>
            <div className="relative">
              <input
                type="text"
                id="loginEmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Nhập email hoặc tên đăng nhập của bạn"
              />
              <i className="fas fa-envelope absolute left-3 top-2.5 text-gray-500"></i>
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="loginPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="loginPassword"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-10 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Nhập mật khẩu của bạn"
              />
              <i className="fas fa-lock absolute left-3 top-2.5 text-gray-500"></i>
              <button
                type="button"
                onClick={togglePassword}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
              </button>
            </div>
          </div>
          <div className="text-right mb-4">
            <a href="#" className="text-sm text-gray-500 hover:text-blue-500">
              Quên mật khẩu?
            </a>
          </div>
          <button
            type="submit"
            className="w-full bg-red-700 text-white py-2 rounded-md hover:bg-red-800 flex items-center justify-center gap-2"
          >
            <i className="fas fa-sign-in-alt"></i>
            ĐĂNG NHẬP
          </button>
        </form>

        <div className="flex items-center my-6">
          <div className="border-t border-gray-300 flex-grow"></div>
          <span className="px-3 text-sm text-gray-500">hoặc đăng nhập bằng</span>
          <div className="border-t border-gray-300 flex-grow"></div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button className="flex items-center justify-center gap-2 py-2 border border-gray-300 rounded-md hover:bg-gray-100">
            <i className="fab fa-google text-red-500"></i>
            Google
          </button>
          <button className="flex items-center justify-center gap-2 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-800">
            <i className="fab fa-facebook-f"></i>
            Facebook
          </button>
        </div>
        <div className="text-center text-sm text-gray-500">
          <span>Bạn chưa có tài khoản? </span>
          <button onClick={onSwitchToRegister} className="text-red-700 font-medium hover:underline">
            Đăng ký ngay!
          </button>
        </div>
      </div>
    </div>
  )
}
