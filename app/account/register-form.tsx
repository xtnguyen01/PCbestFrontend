"use client"

import type React from "react"

import { useState } from "react"

interface RegisterFormProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToLogin: () => void
}

export default function RegisterForm({ isOpen, onClose, onSwitchToLogin }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [username, setUsername] = useState("")
  const [lastName, setLastName] = useState("")
  const [firstName, setFirstName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  if (password !== confirmPassword) {
    alert("Mật khẩu xác nhận không khớp!")
    return
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/User/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userName: username,
        passWord: password,
        lastName,
        firstName,
        email,
      }),
    })

    if (res.ok) {
      alert("Đăng ký thành công! Mời bạn đăng nhập.")
      onSwitchToLogin()
    } else {
      const data = await res.json()
      alert(data.message || "Đăng ký thất bại.")
    }
  } catch (error) {
    console.error("Lỗi đăng ký:", error)
    alert("Có lỗi xảy ra khi đăng ký.")
  }
}

  const togglePassword = () => {
    setShowPassword(!showPassword)
  }

  const toggleConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-600 text-2xl hover:text-gray-800">
          <i className="fas fa-times"></i>
        </button>
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-8">ĐĂNG KÝ</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="registerUsername" className="block text-sm font-medium text-gray-700 mb-1">
              Tên đăng nhập
            </label>
            <div className="relative">
              <input
                type="text"
                id="registerUsername"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Nhập tên đăng nhập mong muốn"
              />
              <i className="fas fa-user absolute left-3 top-2.5 text-gray-500"></i>
            </div>
          </div>

          {/* Họ và Tên trên cùng 1 dòng */}
          <div className="mb-4 flex gap-3">
            <div className="flex-[2]">
              <label htmlFor="registerLastName" className="block text-sm font-medium text-gray-700 mb-1">
                Họ
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="registerLastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full pl-10 pr-3 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                  placeholder="Nhập họ và tên đệm"
                />
                <i className="fas fa-user-tag absolute left-3 top-2.5 text-gray-500"></i>
              </div>
            </div>
            <div className="flex-1">
              <label htmlFor="registerFirstName" className="block text-sm font-medium text-gray-700 mb-1">
                Tên
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="registerFirstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="w-full pl-10 pr-3 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                  placeholder="Nhập tên"
                />
                <i className="fas fa-user-circle absolute left-3 top-2.5 text-gray-500"></i>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="registerEmail" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                id="registerEmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Nhập địa chỉ email của bạn"
              />
              <i className="fas fa-envelope absolute left-3 top-2.5 text-gray-500"></i>
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="registerPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="registerPassword"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-10 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Tạo mật khẩu mạnh cho tài khoản"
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
          <div className="mb-4">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full pl-10 pr-10 py-2 border rounded-md focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Nhập lại mật khẩu để xác nhận"
              />
              <i className="fas fa-lock absolute left-3 top-2.5 text-gray-500"></i>
              <button
                type="button"
                onClick={toggleConfirmPassword}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                <i className={`fas ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-red-700 text-white py-2 rounded-md hover:bg-red-800 flex items-center justify-center gap-2"
          >
            <i className="fas fa-user-plus"></i>
            ĐĂNG KÝ
          </button>
        </form>
        <div className="flex items-center my-6">
          <div className="border-t border-gray-300 flex-grow"></div>
          <span className="px-3 text-sm text-gray-500">hoặc đăng ký bằng</span>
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
          <span>Bạn đã có tài khoản? </span>
          <button onClick={onSwitchToLogin} className="text-red-700 font-medium hover:underline">
            Đăng nhập ngay!
          </button>
        </div>
      </div>
    </div>
  )
}
