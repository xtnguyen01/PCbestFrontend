"use client"

import { useEffect, useState, useRef } from "react"
import LoginForm from "../account/login-form"
import RegisterForm from "../account/register-form"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { CART_COUNT_KEY, CART_QTY_KEY } from "@/lib/cart-counter";
import Image from "next/image"

interface User {
  username: string
  email: string
  firstName?: string
  lastName?: string
}

export default function Header() {
  const [showLoginDropdown, setShowLoginDropdown] = useState(false)
  const [showLoginForm, setShowLoginForm] = useState(false)
  const [showRegisterForm, setShowRegisterForm] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const loginTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()
  const [badgeQty, setBadgeQty] = useState(0);
  useEffect(() => {
    const read = () => {
      const qty = Number(localStorage.getItem(CART_QTY_KEY) || 0);
      setBadgeQty(qty);
    };

    // đọc lần đầu khi vào bất kỳ trang nào có Header
    read();

    // nghe thay đổi từ tab khác
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_QTY_KEY || e.key === CART_COUNT_KEY || e.key === null) read();
    };

    // nghe event nội bộ do ta bắn từ util/nút add
    const onLocal = () => read();

    window.addEventListener("storage", onStorage);
    window.addEventListener("cart:changed", onLocal as EventListener);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("cart:changed", onLocal as EventListener);
    };
  }, [])

  // Check for saved user on component mount
  useEffect(() => {
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  useEffect(() => {
    return () => {
      if (loginTimeoutRef.current) {
        clearTimeout(loginTimeoutRef.current)
      }
    }
  }, [])

  const handleLoginMouseEnter = () => {
    if (loginTimeoutRef.current) {
      clearTimeout(loginTimeoutRef.current)
    }
    setShowLoginDropdown(true)
  }

  const handleLoginMouseLeave = () => {
    loginTimeoutRef.current = setTimeout(() => {
      setShowLoginDropdown(false)
    }, 200)
  }

  const handleOpenLoginForm = () => {
    setShowLoginDropdown(false)
    setShowLoginForm(true)
    setShowRegisterForm(false)
  }

  const handleOpenRegisterForm = () => {
    setShowLoginDropdown(false)
    setShowRegisterForm(true)
    setShowLoginForm(false)
  }

  const handleCloseLoginForm = () => {
    setShowLoginForm(false)
  }

  const handleCloseRegisterForm = () => {
    setShowRegisterForm(false)
  }

  const handleSwitchToRegister = () => {
    setShowLoginForm(false)
    setShowRegisterForm(true)
  }

  const handleSwitchToLogin = () => {
    setShowRegisterForm(false)
    setShowLoginForm(true)
  }

const handleLoginSuccess = (userData: User) => {
  localStorage.setItem("user", JSON.stringify(userData))
  setUser(userData)
}


const handleLogout = () => {
  localStorage.removeItem("user")
  localStorage.removeItem("token") // ✅ Thêm dòng này
  setUser(null)
  setShowLoginDropdown(false)
}
  // Handle cart click
  const handleCartClick = () => {
    router.push("/cart")
  }

  return (
    <>
      <header className="main-header bg-[#56719d] h-[73px]">
        <div className="mx-auto lg:max-w-[1220px] lg:px-[10px] text-white">
          <div className="mx-auto px-4 py-3 flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center">
              <a href="/" className="mr-6">
                <div className="flex items-center">
                  <div className="w-8 h-8 mr-1">
                    <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2L2 19h20L12 2z" />
                    </svg>
                  </div>
                  <span className="font-bold text-xl">PCBEST</span>
                </div>
              </a>

              {/* Category Menu */}
              <button className="flex items-center lg:bg-[#1f2937] bg-transparent px-3 py-2 rounded">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6 lg:mr-2"
                >
                  <line x1="4" x2="20" y1="12" y2="12"></line>
                  <line x1="4" x2="20" y1="6" y2="6"></line>
                  <line x1="4" x2="20" y1="18" y2="18"></line>
                </svg>
                <span className="hidden lg:inline">Danh mục</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="flex flex-1 max-w-full sm:max-w-xl xl:max-w-2xl mx-2">
              <div className="relative w-full">
                <input type="text" placeholder="Bạn cần tìm gì?" className="w-full py-2 px-4 rounded text-black" />
                <button className="absolute right-0 top-0 h-full px-3 rounded-r">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6 text-gray-600"
                  >
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.3-4.3"></path>
                  </svg>
                </button>
              </div>
            </div>

            {/* Navigation Items */}
            <div className="flex items-center md:space-x-4 lg:space-x-8 space-x-1">
              {/* Hotline */}
              <a href="#" className="flex items-center">
                <div className="relative w-6 h-6 flex items-center justify-center lg:mr-2 hidden md:inline">
                  <svg viewBox="0 0 20 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M4.37476 11.9262H3.24976C2.00711 11.9262 0.999756 12.9386 0.999756 14.1876V17.5797C0.999756 18.8286 2.00711 19.8411 3.24976 19.8411H4.37476C5.6174 19.8411 6.62475 18.8286 6.62475 17.5797V14.1876C6.62475 12.9386 5.6174 11.9262 4.37476 11.9262Z"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                    <path
                      d="M16.7497 11.9264H15.6247C14.3821 11.9264 13.3747 12.9389 13.3747 14.1878V17.5799C13.3747 18.8289 14.3821 19.8413 15.6247 19.8413H16.7497C17.9923 19.8413 18.9997 18.8289 18.9997 17.5799V14.1878C18.9997 12.9389 17.9923 11.9264 16.7497 11.9264Z"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                    <path
                      d="M1 14.1876V10.7955C1 8.39644 1.94821 6.09564 3.63604 4.39925C5.32387 2.70287 7.61305 1.74985 10 1.74985C12.3869 1.74985 14.6761 2.70287 16.364 4.39925C18.0518 6.09564 19 8.39644 19 10.7955V14.1876"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                    <path
                      d="M8.19063 23.9014C5.34558 24.0148 1.68793 22.801 1.86299 19.2078L3.79676 19.2078C3.79676 21.729 5.88816 22.4163 8.19063 22.2935C8.25136 21.9719 8.52587 21.729 8.85602 21.729H11.7511C12.1258 21.729 12.3484 22.2388 12.3484 22.6244V23.5522C12.3484 23.9377 12.0447 24.2502 11.67 24.2502H8.77488C8.5245 24.2502 8.30818 24.1093 8.19063 23.9014Z"
                      fill="white"
                    ></path>
                  </svg>
                </div>
                <div className="flex flex-col leading-[1.2]">
                  <span className="font-medium hidden lg:inline">Hotline</span>
                  <span className="font-semibold hidden lg:inline">1900.5301</span>
                </div>
              </a>

              {/* Showroom */}
              <a href="/showroom" className="flex items-center">
                <div className="relative w-6 h-6 flex items-center justify-center lg:mr-2 hidden md:inline">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                    <circle
                      cx="12"
                      cy="10"
                      r="3"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></circle>
                  </svg>
                </div>
                <div className="flex flex-col leading-[1.2]">
                  <span className="font-medium hidden lg:inline">Hệ thống</span>
                  <span className="font-semibold hidden lg:inline">Showroom</span>
                </div>
              </a>

              {/* Order Tracking */}
              <a href="/order-tracking" className="flex items-center">
                <div className="relative w-6 h-6 flex items-center justify-center lg:mr-2 hidden md:inline">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                    <path
                      d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                  </svg>
                </div>
                <div className="flex flex-col leading-[1.2]">
                  <span className="font-medium hidden lg:inline">Tra cứu</span>
                  <span className="font-semibold hidden lg:inline">đơn hàng</span>
                </div>
              </a>

              {/* Cart */}
              <button onClick={handleCartClick} className="flex items-center">
                <div className="relative w-6 h-6 flex items-center justify-center lg:mr-2">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle
                      cx="9"
                      cy="21"
                      r="1"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></circle>
                    <circle
                      cx="20"
                      cy="21"
                      r="1"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></circle>
                    <path
                      d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    ></path>
                  </svg>
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {badgeQty}
                  </span>
                </div>
                <div className="flex flex-col leading-[1.2]">
                  <span className="font-medium hidden lg:inline">Giỏ</span>
                  <span className="font-semibold hidden lg:inline">hàng</span>
                </div>
              </button>

              {/* Login/User Section with Dropdown */}
              <div className="relative" onMouseEnter={handleLoginMouseEnter} onMouseLeave={handleLoginMouseLeave}>
                <a
                  href="#"
                  className="flex items-center gap-2 lg:h-12 lg:bg-[#1f2937] bg-transparent text-white font-semibold rounded-md transition px-3"
                >
                  {/* ICON: luôn hiển thị, không bị co */}
                  <div className="w-6 h-6 flex items-center justify-center shrink-0 lg:mr-1">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>

                  {/* TEXT: hiển thị full, không cắt, không xuống dòng */}
                  <div className="flex flex-col leading-[1.2] whitespace-nowrap">
                    {user ? (
                      <>
                        <span className="font-medium hidden lg:inline text-xs">Xin chào</span>
                        <span className="font-semibold hidden lg:inline text-xs">
                          {user.lastName && user.firstName ? `${user.lastName} ${user.firstName}` : user.username}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-medium hidden lg:inline">Đăng</span>
                        <span className="font-semibold hidden lg:inline">nhập</span>
                      </>
                    )}
                  </div>
                </a>

                {/* Dropdown */}
                {showLoginDropdown && (
                  <div className="absolute top-full right-0 mt-1 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4">
                      {user ? (
                        // Logged in dropdown
                        <>
                          {/* Greeting Section */}
                          <div className="flex items-center mb-4 pb-4 border-b border-gray-400">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                              <svg
                                width="24"
                                height="23"
                                viewBox="0 0 24 23"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <g clipPath="url(#clip0_102:3778)">
                                  <path
                                    d="M3.73909 2.42375L3.62936 2.8938C3.09762 5.15004 2.22365 7.41897 1.02676 9.63384C0.151328 11.2668 -0.175951 13.1255 0.0909153 14.9487C0.400975 17.0265 1.47017 18.9262 3.10282 20.3001C4.73546 21.6741 6.82234 22.4303 8.98149 22.4305H8.98777C10.169 22.4329 11.339 22.2072 12.4298 21.7666C13.5207 21.3259 14.5107 20.6791 15.3425 19.8635L17.1919 18.0604L22.9027 12.5275C23.1619 12.2758 23.3531 11.9658 23.4594 11.625C23.5657 11.2842 23.5838 10.9231 23.5121 10.5739C23.4403 10.2246 23.281 9.89804 23.0482 9.62309C22.8154 9.34815 22.5163 9.13338 22.1776 8.99786L21.9079 8.89069L23.1062 7.72779C23.3136 7.52718 23.4782 7.28876 23.5907 7.02619C23.7031 6.76361 23.7612 6.48205 23.7615 6.19762C23.7619 5.91319 23.7045 5.63148 23.5928 5.36864C23.481 5.1058 23.317 4.86699 23.1101 4.66589L23.0845 4.64097C22.772 4.33651 22.3727 4.13019 21.9384 4.04871L21.7527 4.0144L21.7885 3.83014C21.8143 3.69732 21.8274 3.56247 21.8277 3.4273C21.8282 3.14265 21.7706 2.86073 21.6582 2.59791C21.5457 2.33509 21.3807 2.09662 21.1727 1.89635L21.1408 1.86533C20.7932 1.52722 20.3402 1.31066 19.8526 1.24951C19.365 1.18836 18.8703 1.28607 18.4458 1.52736L18.2467 1.64065L18.1689 1.42912C18.0577 1.13684 17.8826 0.871558 17.6555 0.651661L17.6342 0.630038C17.2172 0.224597 16.6517 -0.00317383 16.062 -0.00317383C15.4723 -0.00317383 14.9068 0.224597 14.4898 0.630038L7.54388 7.38653L8.50776 3.51426C8.58622 3.20813 8.60136 2.88988 8.55231 2.57801C8.50325 2.26614 8.39097 1.96685 8.22199 1.69751C8.05301 1.42818 7.8307 1.19417 7.56795 1.00906C7.3052 0.823961 7.00726 0.691452 6.69142 0.619232C6.37558 0.547012 6.04813 0.536518 5.72808 0.58836C5.40804 0.640203 5.10177 0.753348 4.82706 0.921228C4.55235 1.08911 4.31467 1.30838 4.12782 1.56631C3.94097 1.82424 3.80867 2.11569 3.7386 2.42375H3.73909ZM5.48172 1.79999C5.64955 1.70979 5.83543 1.65592 6.02665 1.64204C6.21788 1.62817 6.40992 1.65463 6.58966 1.71961C6.9019 1.82981 7.16136 2.04815 7.31834 2.33281C7.47533 2.61747 7.5188 2.94843 7.44043 3.26232L6.01442 8.98846C5.94626 9.22349 6.09708 9.45851 6.28077 9.57038C6.3818 9.63055 6.64766 9.74195 6.94157 9.48295L15.2666 1.38776C15.3708 1.28587 15.4948 1.20511 15.6314 1.15017C15.768 1.09522 15.9144 1.06717 16.0622 1.06765C16.2098 1.0672 16.356 1.09517 16.4924 1.14995C16.6288 1.20473 16.7527 1.28523 16.8569 1.38682L16.8777 1.4075C17.0885 1.61275 17.2068 1.89093 17.2068 2.18097C17.2068 2.471 17.0885 2.74918 16.8777 2.95443L11.76 7.93085C11.661 8.03182 11.6065 8.16644 11.6082 8.30596C11.6098 8.44548 11.6676 8.57883 11.769 8.67752C11.8704 8.77621 12.0075 8.83242 12.151 8.83413C12.2945 8.83585 12.433 8.78293 12.5368 8.68669L18.7726 2.62305C18.877 2.52142 19.001 2.44079 19.1375 2.38578C19.274 2.33077 19.4203 2.30246 19.568 2.30246C19.7158 2.30246 19.8621 2.33077 19.9986 2.38578C20.1351 2.44079 20.259 2.52142 20.3635 2.62305L20.3992 2.65125C20.5039 2.75292 20.5869 2.87364 20.6435 3.00652C20.7001 3.1394 20.7293 3.28182 20.7293 3.42566C20.7293 3.5695 20.7001 3.71192 20.6435 3.8448C20.5869 3.97768 20.5039 4.0984 20.3992 4.20007L18.7267 5.81986C17.1823 7.31556 15.4802 8.96355 14.1465 10.2562C14.0917 10.3047 14.0476 10.3635 14.0168 10.4291C13.9859 10.4947 13.9691 10.5656 13.9673 10.6377C13.9654 10.7098 13.9786 10.7815 14.006 10.8484C14.0334 10.9154 14.0745 10.9763 14.1267 11.0274C14.179 11.0786 14.2413 11.1189 14.31 11.146C14.3788 11.173 14.4524 11.1863 14.5265 11.1849C14.6006 11.1836 14.6737 11.1676 14.7413 11.1381C14.809 11.1085 14.8697 11.066 14.92 11.013L14.9238 11.0092C16.1662 9.80588 19.5369 6.54091 20.7212 5.3954C20.9324 5.19126 21.2181 5.07668 21.5159 5.07668C21.8137 5.07668 22.0994 5.19126 22.3106 5.3954L22.3362 5.42032C22.4413 5.52196 22.5247 5.64281 22.5816 5.77591C22.6386 5.90902 22.6679 6.05175 22.6679 6.1959C22.6679 6.34005 22.6386 6.48278 22.5816 6.61588C22.5247 6.74898 22.4413 6.86983 22.3362 6.97148L21.5662 7.71745C19.7858 9.43877 17.4278 11.7232 15.8752 13.2274C15.7722 13.3276 15.7144 13.4634 15.7144 13.6051C15.7144 13.7467 15.7722 13.8825 15.8752 13.9827C15.9261 14.0324 15.9867 14.0718 16.0533 14.0987C16.12 14.1256 16.1914 14.1394 16.2636 14.1394C16.3357 14.1394 16.4072 14.1256 16.4738 14.0987C16.5405 14.0718 16.601 14.0324 16.652 13.9827L20.0575 10.6835L20.5409 10.2172C20.7525 10.0144 21.038 9.90098 21.3352 9.90168C21.6323 9.90239 21.9172 10.0171 22.1279 10.2209C22.3388 10.4263 22.4572 10.7046 22.4572 10.9949C22.4572 11.2851 22.3388 11.5635 22.1279 11.7688L16.4151 17.3051L14.5647 19.1091C13.8347 19.8249 12.9658 20.3927 12.0083 20.7794C11.0509 21.1662 10.024 21.3642 8.98729 21.3621H8.98149C7.08659 21.3618 5.25514 20.698 3.82228 19.4923C2.38941 18.2865 1.45093 16.6194 1.17855 14.7959C0.943867 13.1952 1.23127 11.5633 2.00032 10.1297C3.24167 7.83261 4.15045 5.47625 4.70152 3.13023L4.81125 2.66018C4.85293 2.4784 4.93439 2.30747 5.05008 2.15904C5.16578 2.01061 5.313 1.88815 5.48172 1.79999Z"
                                    fill="black"
                                  ></path>
                                </g>
                                <defs>
                                  <clipPath id="clip0_102:3778">
                                    <rect width="24" height="23" fill="white"></rect>
                                  </clipPath>
                                </defs>
                              </svg>
                            </div>
                            <span className="text-gray-700 font-medium">
                              Xin chào, {user.lastName && user.firstName
                                ? `${user.lastName} ${user.firstName}`
                                : user.username}
                            </span>
                          </div>

                          {/* Menu Items */}
                          <div className="space-y-1">
                            {/* My Orders */}
                            <div className="flex items-center text-gray-700 hover:text-red-600 cursor-pointer transition p-2 hover:bg-gray-50 rounded">
                              <div className="w-6 h-6 flex items-center justify-center mr-3">
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  <path
                                    d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <span className="font-medium">Đơn hàng của tôi</span>
                            </div>

                            {/* Recently Viewed */}
                            <div className="flex items-center text-gray-700 hover:text-red-600 cursor-pointer transition p-2 hover:bg-gray-50 rounded">
                              <div className="w-6 h-6 flex items-center justify-center mr-3">
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  <circle
                                    cx="12"
                                    cy="12"
                                    r="3"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <span className="font-medium">Đã xem gần đây</span>
                            </div>

                            {/* Logout */}
                            <div
                              onClick={handleLogout}
                              className="flex items-center text-gray-700 hover:text-red-600 cursor-pointer transition p-2 hover:bg-gray-50 rounded"
                            >
                              <div className="w-6 h-6 flex items-center justify-center mr-3">
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <span className="font-medium">Đăng xuất</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        // Not logged in dropdown
                        <>
                          {/* Greeting Section */}
                          <div className="flex items-center mb-4">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                              <svg
                                width="24"
                                height="23"
                                viewBox="0 0 24 23"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <g clipPath="url(#clip0_102:3778)">
                                  <path
                                    d="M3.73909 2.42375L3.62936 2.8938C3.09762 5.15004 2.22365 7.41897 1.02676 9.63384C0.151328 11.2668 -0.175951 13.1255 0.0909153 14.9487C0.400975 17.0265 1.47017 18.9262 3.10282 20.3001C4.73546 21.6741 6.82234 22.4303 8.98149 22.4305H8.98777C10.169 22.4329 11.339 22.2072 12.4298 21.7666C13.5207 21.3259 14.5107 20.6791 15.3425 19.8635L17.1919 18.0604L22.9027 12.5275C23.1619 12.2758 23.3531 11.9658 23.4594 11.625C23.5657 11.2842 23.5838 10.9231 23.5121 10.5739C23.4403 10.2246 23.281 9.89804 23.0482 9.62309C22.8154 9.34815 22.5163 9.13338 22.1776 8.99786L21.9079 8.89069L23.1062 7.72779C23.3136 7.52718 23.4782 7.28876 23.5907 7.02619C23.7031 6.76361 23.7612 6.48205 23.7615 6.19762C23.7619 5.91319 23.7045 5.63148 23.5928 5.36864C23.481 5.1058 23.317 4.86699 23.1101 4.66589L23.0845 4.64097C22.772 4.33651 22.3727 4.13019 21.9384 4.04871L21.7527 4.0144L21.7885 3.83014C21.8143 3.69732 21.8274 3.56247 21.8277 3.4273C21.8282 3.14265 21.7706 2.86073 21.6582 2.59791C21.5457 2.33509 21.3807 2.09662 21.1727 1.89635L21.1408 1.86533C20.7932 1.52722 20.3402 1.31066 19.8526 1.24951C19.365 1.18836 18.8703 1.28607 18.4458 1.52736L18.2467 1.64065L18.1689 1.42912C18.0577 1.13684 17.8826 0.871558 17.6555 0.651661L17.6342 0.630038C17.2172 0.224597 16.6517 -0.00317383 16.062 -0.00317383C15.4723 -0.00317383 14.9068 0.224597 14.4898 0.630038L7.54388 7.38653L8.50776 3.51426C8.58622 3.20813 8.60136 2.88988 8.55231 2.57801C8.50325 2.26614 8.39097 1.96685 8.22199 1.69751C8.05301 1.42818 7.8307 1.19417 7.56795 1.00906C7.3052 0.823961 7.00726 0.691452 6.69142 0.619232C6.37558 0.547012 6.04813 0.536518 5.72808 0.58836C5.40804 0.640203 5.10177 0.753348 4.82706 0.921228C4.55235 1.08911 4.31467 1.30838 4.12782 1.56631C3.94097 1.82424 3.80867 2.11569 3.7386 2.42375H3.73909ZM5.48172 1.79999C5.64955 1.70979 5.83543 1.65592 6.02665 1.64204C6.21788 1.62817 6.40992 1.65463 6.58966 1.71961C6.9019 1.82981 7.16136 2.04815 7.31834 2.33281C7.47533 2.61747 7.5188 2.94843 7.44043 3.26232L6.01442 8.98846C5.94626 9.22349 6.09708 9.45851 6.28077 9.57038C6.3818 9.63055 6.64766 9.74195 6.94157 9.48295L15.2666 1.38776C15.3708 1.28587 15.4948 1.20511 15.6314 1.15017C15.768 1.09522 15.9144 1.06717 16.0622 1.06765C16.2098 1.0672 16.356 1.09517 16.4924 1.14995C16.6288 1.20473 16.7527 1.28523 16.8569 1.38682L16.8777 1.4075C17.0885 1.61275 17.2068 1.89093 17.2068 2.18097C17.2068 2.471 17.0885 2.74918 16.8777 2.95443L11.76 7.93085C11.661 8.03182 11.6065 8.16644 11.6082 8.30596C11.6098 8.44548 11.6676 8.57883 11.769 8.67752C11.8704 8.77621 12.0075 8.83242 12.151 8.83413C12.2945 8.83585 12.433 8.78293 12.5368 8.68669L18.7726 2.62305C18.877 2.52142 19.001 2.44079 19.1375 2.38578C19.274 2.33077 19.4203 2.30246 19.568 2.30246C19.7158 2.30246 19.8621 2.33077 19.9986 2.38578C20.1351 2.44079 20.259 2.52142 20.3635 2.62305L20.3992 2.65125C20.5039 2.75292 20.5869 2.87364 20.6435 3.00652C20.7001 3.1394 20.7293 3.28182 20.7293 3.42566C20.7293 3.5695 20.7001 3.71192 20.6435 3.8448C20.5869 3.97768 20.5039 4.0984 20.3992 4.20007L18.7267 5.81986C17.1823 7.31556 15.4802 8.96355 14.1465 10.2562C14.0917 10.3047 14.0476 10.3635 14.0168 10.4291C13.9859 10.4947 13.9691 10.5656 13.9673 10.6377C13.9654 10.7098 13.9786 10.7815 14.006 10.8484C14.0334 10.9154 14.0745 10.9763 14.1267 11.0274C14.179 11.0786 14.2413 11.1189 14.31 11.146C14.3788 11.173 14.4524 11.1863 14.5265 11.1849C14.6006 11.1836 14.6737 11.1676 14.7413 11.1381C14.809 11.1085 14.8697 11.066 14.92 11.013L14.9238 11.0092C16.1662 9.80588 19.5369 6.54091 20.7212 5.3954C20.9324 5.19126 21.2181 5.07668 21.5159 5.07668C21.8137 5.07668 22.0994 5.19126 22.3106 5.3954L22.3362 5.42032C22.4413 5.52196 22.5247 5.64281 22.5816 5.77591C22.6386 5.90902 22.6679 6.05175 22.6679 6.1959C22.6679 6.34005 22.6386 6.48278 22.5816 6.61588C22.5247 6.74898 22.4413 6.86983 22.3362 6.97148L21.5662 7.71745C19.7858 9.43877 17.4278 11.7232 15.8752 13.2274C15.7722 13.3276 15.7144 13.4634 15.7144 13.6051C15.7144 13.7467 15.7722 13.8825 15.8752 13.9827C15.9261 14.0324 15.9867 14.0718 16.0533 14.0987C16.12 14.1256 16.1914 14.1394 16.2636 14.1394C16.3357 14.1394 16.4072 14.1256 16.4738 14.0987C16.5405 14.0718 16.601 14.0324 16.652 13.9827L20.0575 10.6835L20.5409 10.2172C20.7525 10.0144 21.038 9.90098 21.3352 9.90168C21.6323 9.90239 21.9172 10.0171 22.1279 10.2209C22.3388 10.4263 22.4572 10.7046 22.4572 10.9949C22.4572 11.2851 22.3388 11.5635 22.1279 11.7688L16.4151 17.3051L14.5647 19.1091C13.8347 19.8249 12.9658 20.3927 12.0083 20.7794C11.0509 21.1662 10.024 21.3642 8.98729 21.3621H8.98149C7.08659 21.3618 5.25514 20.698 3.82228 19.4923C2.38941 18.2865 1.45093 16.6194 1.17855 14.7959C0.943867 13.1952 1.23127 11.5633 2.00032 10.1297C3.24167 7.83261 4.15045 5.47625 4.70152 3.13023L4.81125 2.66018C4.85293 2.4784 4.93439 2.30747 5.05008 2.15904C5.16578 2.01061 5.313 1.88815 5.48172 1.79999Z"
                                    fill="black"
                                  ></path>
                                </g>
                                <defs>
                                  <clipPath id="clip0_102:3778">
                                    <rect width="24" height="23" fill="white"></rect>
                                  </clipPath>
                                </defs>
                              </svg>
                            </div>
                            <span className="text-gray-700 font-md">Xin chào, vui lòng đăng nhập</span>
                          </div>

                          {/* Login Buttons */}
                          <div className="flex gap-3 mb-4">
                            <button
                              onClick={handleOpenLoginForm}
                              className="flex-1 bg-black text-white py-2 px-4 rounded font-medium hover:bg-gray-900 transition"
                            >
                              ĐĂNG NHẬP
                            </button>
                            <button
                              onClick={handleOpenRegisterForm}
                              className="flex-1 bg-white text-black py-2 px-4 rounded border border-gray-900 font-medium hover:bg-gray-50 transition"
                            >
                              ĐĂNG KÝ
                            </button>
                          </div>

                          {/* Help Section */}
                          <div className="flex items-center text-gray-600 hover:text-red-600 cursor-pointer transition">
                            <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center mr-2">
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                <path
                                  d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M12 17h.01"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                            <span className="text-sm font-medium">Trợ giúp</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="sub-header bg-white border-b border-[#E0E0E0] hidden sm:block">
        <div className="">
          <div className="mx-auto px-4 overflow-x-hidden">
            <div className="flex items-center justify-center flex-wrap gap-2 lg:flex-nowrap whitespace-nowrap">
              {/* Menu Item 1 */}
              <div className="flex items-center">
                <div className="flex items-center justify-center px-3 py-2 group hover:text-red-600 transition-colors rounded-md cursor-pointer">
                  <div className="flex items-center justify-center text-gray-600 group-hover:text-red-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                      <line x1="7" y1="7" x2="7.01" y2="7"></line>
                    </svg>
                  </div>
                  <span className="ml-2 font-medium text-gray-700 group-hover:text-red-600">
                    Build PC tặng màn 240Hz
                  </span>
                </div>
                <div className="h-6 w-px bg-gray-300 mx-1"></div>
              </div>

              {/* Menu Item 2 */}
              <div className="flex items-center">
                <div className="flex items-center justify-center px-3 py-2 group hover:text-red-600 transition-colors rounded-md cursor-pointer">
                  <div className="flex items-center justify-center text-gray-600 group-hover:text-red-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                  </div>
                  <span className="ml-2 font-medium text-gray-700 group-hover:text-red-600">Tin công nghệ</span>
                </div>
                <div className="h-6 w-px bg-gray-300 mx-1"></div>
              </div>

              {/* Menu Item 3 */}
              <div className="flex items-center">
                <div className="flex items-center justify-center px-3 py-2 group hover:text-red-600 transition-colors rounded-md cursor-pointer">
                  <div className="flex items-center justify-center text-gray-600 group-hover:text-red-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                    </svg>
                  </div>
                  <span className="ml-2 font-medium text-gray-700 group-hover:text-red-600">Dịch vụ sửa chữa</span>
                </div>
                <div className="h-6 w-px bg-gray-300 mx-1"></div>
              </div>

              {/* Menu Item 4 */}
              <div className="flex items-center">
                <Link
                  href="/support"
                  className="flex items-center justify-center px-3 py-2 group hover:text-red-600 transition-colors rounded-md cursor-pointer"
                >
                  <div className="flex items-center justify-center text-gray-600 group-hover:text-red-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                      <line x1="1" y1="10" x2="23" y2="10"></line>
                    </svg>
                  </div>
                  <span className="ml-2 font-medium text-gray-700 group-hover:text-red-600">Hỗ trợ khách hàng</span>
                </Link>
                <div className="h-6 w-px bg-gray-300 mx-1"></div>
              </div>

              {/* Menu Item 5 */}
              <div className="flex items-center">
                <div className="flex items-center justify-center px-3 py-2 group hover:text-red-600 transition-colors rounded-md cursor-pointer">
                  <div className="flex items-center justify-center text-gray-600 group-hover:text-red-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M23 4v6h-6"></path>
                      <path d="M1 20v-6h6"></path>
                      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                    </svg>
                  </div>
                  <span className="ml-2 font-medium text-gray-700 group-hover:text-red-600">Thủ cũ đổi mới</span>
                </div>
                <div className="h-6 w-px bg-gray-300 mx-1"></div>
              </div>

              {/* Menu Item 6 (Last) */}
              <div className="flex items-center">
                <div className="flex items-center justify-center px-3 py-2 group hover:text-red-600 transition-colors rounded-md cursor-pointer">
                  <div className="flex items-center justify-center text-gray-600 group-hover:text-red-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                  </div>
                  <span className="ml-2 font-medium text-gray-700 group-hover:text-red-600">Tra cứu bảo hành</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Login and Register Forms */}
      <LoginForm
        isOpen={showLoginForm}
        onClose={handleCloseLoginForm}
        onSwitchToRegister={handleSwitchToRegister}
        onLoginSuccess={handleLoginSuccess}
      />
      <RegisterForm isOpen={showRegisterForm} onClose={handleCloseRegisterForm} onSwitchToLogin={handleSwitchToLogin} />
    </>
  )
}