// app/cart/page.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Header from "../user/header"
import Footer from "../user/footer"
import Image from "next/image"

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
const GUEST_KEY = "guest_cart"

// ADD: keys lưu đếm giỏ hàng
const CART_COUNT_KEY = "cart_count"       // số mặt hàng (distinct)
const CART_QTY_KEY   = "cart_total_qty"   // tổng số lượng (sum)

interface CartItem {
  id: number
  name: string
  image: string
  price: number
  originalPrice: number
  quantity: number
}

function getAuth() {
  if (typeof window === "undefined") return { token: "", user: null as any }
  const token = localStorage.getItem("token") || ""
  const userStr = localStorage.getItem("user") || ""
  let user: any = null
  try { user = JSON.parse(userStr) } catch {}
  return { token, user }
}

export default function CartPage() {
  const router = useRouter()

  // ===== State =====
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCoupon, setShowCoupon] = useState(false)
  const [couponCode, setCouponCode] = useState("")

  // ===== Helpers =====
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(price) + "đ"

  // Tạm tính (subtotal)
  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  )

  // Phí vận chuyển: >5tr => 0, ngược lại 40k (nếu subtotal > 0)
  const shippingFee = useMemo(() => (subtotal > 5_000_000 ? 0 : (subtotal > 0 ? 40_000 : 0)), [subtotal])

  // Tổng thanh toán = Tạm tính + Phí vận chuyển
  const grandTotal = useMemo(() => subtotal + shippingFee, [subtotal, shippingFee])

  // ===== Load cart (user vs guest) =====
  const loadCart = async () => {
    setLoading(true); setError(null)
    const { token } = getAuth()
    try {
      if (token) {
        const res = await fetch(`${apiBase}/api/Cart`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        if (!res.ok) throw new Error(await res.text().catch(() => "Load cart failed"))
        const items = (await res.json()) as CartItem[]
        setCartItems(items || [])
      } else {
        const raw = localStorage.getItem(GUEST_KEY)
        let arr: { productId: number; quantity: number }[] = []
        try { arr = raw ? JSON.parse(raw) : [] } catch {}
        if (arr.length === 0) { setCartItems([]); return }

        const res = await fetch(`${apiBase}/api/Cart/preview`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(arr),
        })
        if (!res.ok) throw new Error(await res.text().catch(() => "Preview failed"))
        const items = (await res.json()) as CartItem[]
        setCartItems(items || [])
      }
    } catch (e: any) {
      setError(e?.message || "Không tải được giỏ hàng")
      setCartItems([])
    } finally {
      setLoading(false)
    }
  }

  // Scroll to top + load cart on mount
  useEffect(() => {
    window.scrollTo(0, 0)
    loadCart()
  }, [])

  // ===== Lưu số lượng/đếm vào localStorage khi cartItems đổi =====
  useEffect(() => {
    if (typeof window === "undefined") return
    const distinctCount = cartItems.length
    const totalQty = cartItems.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0)

    localStorage.setItem(CART_COUNT_KEY, String(distinctCount))
    localStorage.setItem(CART_QTY_KEY, String(totalQty))

    // phát sự kiện để các component khác (Header, v.v.) có thể cập nhật badge
    window.dispatchEvent(new CustomEvent("cart:changed", {
      detail: { distinctCount, totalQty }
    }))
  }, [cartItems])

  // ===== Update quantity =====
  const updateQuantity = async (id: number, newQuantity: number) => {
    if (newQuantity < 1) return
    const { token } = getAuth()
    try {
      if (token) {
        const res = await fetch(`${apiBase}/api/Cart/quantity`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId: id, quantity: newQuantity }),
        })
        if (!res.ok) throw new Error(await res.text().catch(() => "Update failed"))
      } else {
        const raw = localStorage.getItem(GUEST_KEY)
        let arr: { productId: number; quantity: number }[] = []
        try { arr = raw ? JSON.parse(raw) : [] } catch {}
        const f = arr.find(x => x.productId === id)
        if (f) f.quantity = newQuantity
        localStorage.setItem(GUEST_KEY, JSON.stringify(arr))
      }
      setCartItems(prev => prev.map(it => it.id === id ? { ...it, quantity: newQuantity } : it))
    } catch (e: any) {
      alert(e?.message || "Cập nhật số lượng thất bại")
    }
  }

  // ===== Remove item =====
  const removeItem = async (id: number) => {
    const { token } = getAuth()
    try {
      if (token) {
        const res = await fetch(`${apiBase}/api/Cart/item/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) throw new Error(await res.text().catch(() => "Delete failed"))
      } else {
        const raw = localStorage.getItem(GUEST_KEY)
        let arr: { productId: number; quantity: number }[] = []
        try { arr = raw ? JSON.parse(raw) : [] } catch {}
        arr = arr.filter(x => x.productId !== id)
        localStorage.setItem(GUEST_KEY, JSON.stringify(arr))
      }
      setCartItems(prev => prev.filter(it => it.id !== id))
    } catch (e: any) {
      alert(e?.message || "Xóa sản phẩm thất bại")
    }
  }

  // ===== UI Events =====
  const handleContinueShopping = () => router.push("/")

  // ===== Render =====
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-200">
        <Header />
        <main className="max-w-4xl mx-auto px-4 pt-6">
          <div className="mb-6">
            <button className="flex items-center text-blue-600 hover:text-blue-700 transition-colors duration-200" disabled>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Đang tải giỏ hàng…
            </button>
          </div>
          <div className="bg-white p-8 rounded-lg text-center text-gray-500">Vui lòng đợi…</div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-200">
      <Header />

      <main className="max-w-4xl mx-auto px-4 pt-6">
        {/* Back to Shopping Button */}
        <div className="mb-6">
          <button
            onClick={handleContinueShopping}
            className="flex items-center text-blue-600 hover:text-blue-700 transition-colors duration-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Mua thêm sản phẩm khác
          </button>
        </div>

        {/* Checkout Steps - Horizontal Layout */}
        <div className="bg-rose-50 p-6 mb-5 rounded-lg">
          <div className="flex justify-between items-center relative">
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-300 -z-10"></div>
            <div className="absolute top-6 left-0 w-0 h-0.5 bg-red-500 transition-all duration-300" style={{ width: "0%" }}></div>

            <div className="flex flex-col items-center bg-rose-50 px-2">
              <div className="w-12 h-12 rounded-full bg-red-500 text-white flex items-center justify-center mb-2 relative z-10">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-red-500">Giỏ hàng</span>
            </div>

            <div className="flex flex-col items-center bg-rose-50 px-2">
              <div className="w-12 h-12 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center mb-2 relative z-10">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-500">Thông tin đặt hàng</span>
            </div>

            <div className="flex flex-col items-center bg-rose-50 px-2">
              <div className="w-12 h-12 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center mb-2 relative z-10">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                  <path
                    fillRule="evenodd"
                    d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-500">Thanh toán</span>
            </div>

            <div className="flex flex-col items-center bg-rose-50 px-2">
              <div className="w-12 h-12 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center mb-2 relative z-10">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-500">Hoàn tất</span>
            </div>
          </div>
        </div>

        {/* Cart Items */}
        <div className="space-y-4">
          {error && (
            <div className="bg-white p-4 rounded-lg border text-red-600">
              {error}
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="bg-white p-8 rounded-lg text-center">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h8m-8 0a2 2 0 100 4 2 2 0 000-4zm8 0a2 2 0 100 4 2 2 0 000-4z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Giỏ hàng trống</h3>
              <p className="text-gray-500 mb-4">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
              <button
                onClick={handleContinueShopping}
                className="inline-block bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-lg border">
                <div className="flex items-start gap-4">
                  {/* Product Image and Delete Button */}
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-20 flex-shrink-0 mb-3 relative">
                      <Image
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex items-center text-gray-500 hover:text-red-500 transition-colors text-sm"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Xóa
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 mb-4 text-lg leading-relaxed max-w-md">{item.name}</h3>
                  </div>

                  {/* Price and Quantity */}
                  <div className="flex flex-col items-end gap-4">
                    {/* Price */}
                    <div className="text-right">
                      <div className="text-xl font-bold text-red-600 mb-1">{formatPrice(item.price)}</div>
                      <div className="text-sm text-gray-500 line-through">{formatPrice(item.originalPrice)}</div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center border rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-3 py-2 hover:bg-gray-100 transition-colors text-lg font-medium"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, Number.parseInt(e.target.value) || 1)}
                        className="w-16 text-center border-0 focus:ring-0 py-2"
                        min="1"
                      />
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-2 hover:bg-gray-100 transition-colors text-lg font-medium"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Summary */}
        {cartItems.length > 0 && (
          <div className="mt-5 bg-white p-6 rounded-lg">
            {/* Coupon Section */}
            <div className="border-b pb-4 mb-4">
              <button
                onClick={() => setShowCoupon(!showCoupon)}
                className="flex items-center text-blue-600 hover:text-blue-700 transition-colors duration-200 w-full sm:w-auto"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                  />
                </svg>
                Sử dụng mã giảm giá
                <svg
                  className={`w-4 h-4 ml-2 transition-transform duration-200 ${showCoupon ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {showCoupon && (
                <div className="mt-4 transition-all duration-300 ease-in-out">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Nhập mã giảm giá/Phiếu mua hàng"
                      className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                    <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md transition-colors duration-200 w-full sm:w-auto">
                      Áp dụng
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Tạm tính:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Phí vận chuyển:</span>
                {shippingFee === 0 ? (
                  <span className="text-green-600">Miễn phí</span>
                ) : (
                  <span>{formatPrice(shippingFee)}</span>
                )}
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Tổng tiền:</span>
                  <span className="text-red-600">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => router.push("/cart/order-info")}
                className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg font-medium transition-colors duration-200 mt-4"
              >
                ĐẶT HÀNG NGAY
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
