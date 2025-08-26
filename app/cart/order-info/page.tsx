// app/cart/order-info/page.tsx
"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Header from "../../user/header"
import Footer from "../../user/footer"

type Province = { code: number; name: string }
type District = { code: number; name: string }
type Ward = { code: number; name: string }

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
const VN_API = "https://provinces.open-api.vn/api"
const ORDER_INFO_KEY = "orderInfo"

function getToken() {
  if (typeof window === "undefined") return ""
  return localStorage.getItem("token") || ""
}
function VND(n: number) {
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(n) + "đ"
}

export default function OrderInfoPage() {
  const router = useRouter()

  // ===== Tổng tiền từ API (chỉ user đăng nhập) =====
  const [subtotal, setSubtotal] = useState(0)
  const [shippingFee, setShippingFee] = useState(0)
  const [grandTotal, setGrandTotal] = useState(0)
  const [priceLoading, setPriceLoading] = useState(true)
  const [priceError, setPriceError] = useState<string | null>(null)

  // form
  const [formData, setFormData] = useState({
    gender: "anh",
    fullName: "",
    phone: "",
    province: "", // name
    district: "", // name
    ward: "",     // name
    address: "",
    companyName: "",
    companyAddress: "",
    taxCode: "",
    email: "",
    notes: "",
    needInvoice: false,
  })

  // flag để tránh autosave trước khi hydrate
  const [hydrated, setHydrated] = useState(false)

  // code đã chọn (để load cấp dưới)
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<number | null>(null)
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<number | null>(null)

  // danh sách
  const [provinces, setProvinces] = useState<Province[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [wards, setWards] = useState<Ward[]>([])

  // Scroll to top when component mounts
  useEffect(() => { if (typeof window !== "undefined") window.scrollTo(0, 0) }, [])

  // ===== Bắt buộc đăng nhập + lấy summary =====
  useEffect(() => {
    const token = getToken()
    if (!token) {
      alert("Vui lòng đăng nhập để tiếp tục đặt hàng.")
      router.replace("/cart")
      return
    }
    ;(async () => {
      setPriceLoading(true); setPriceError(null)
      try {
        const res = await fetch(`${apiBase}/api/Cart/summary`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        if (!res.ok) throw new Error(await res.text().catch(() => "Không lấy được tổng tiền"))
        const j = await res.json()
        setSubtotal(Math.round(j?.subtotal ?? 0))
        setShippingFee(Math.round(j?.shippingFee ?? 0))
        setGrandTotal(Math.round(j?.total ?? 0))
      } catch (e: any) {
        setPriceError(e?.message || "Không lấy được tổng tiền")
      } finally {
        setPriceLoading(false)
      }
    })()
  }, [router])

  // ===== Hydrate form từ localStorage (nếu có) — chạy TRƯỚC autosave =====
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(ORDER_INFO_KEY) : null
      if (raw) {
        const saved = JSON.parse(raw)
        setFormData(prev => ({ ...prev, ...saved }))
      }
    } catch {}
    // bật cờ sau một tick để đảm bảo state đã set
    const t = setTimeout(() => setHydrated(true), 0)
    return () => clearTimeout(t)
  }, [])

  // ===== Tự lưu form vào localStorage mỗi khi thay đổi — CHỈ khi đã hydrated =====
  useEffect(() => {
    if (!hydrated) return
    try {
      const payload = { ...formData, subtotal, shippingFee, grandTotal }
      localStorage.setItem(ORDER_INFO_KEY, JSON.stringify(payload))
    } catch {}
  }, [hydrated, formData, subtotal, shippingFee, grandTotal])

  // Load provinces & nếu đã có province name thì map sang code
  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch(`${VN_API}/p/`)
        const data = (await res.json()) as Province[]
        const sorted = (data ?? []).sort((a,b)=>a.name.localeCompare(b.name, "vi"))
        setProvinces(sorted)
      } catch (e) {
        console.error("Load provinces failed", e)
      }
    })()
  }, [])

  // Đồng bộ tên tỉnh -> code khi có provinces hoặc khi tên thay đổi (sau hydrate)
  useEffect(() => {
    if (!provinces.length) return
    if (!formData.province) return
    const found = provinces.find(p => p.name === formData.province)
    setSelectedProvinceCode(found ? found.code : null)
  }, [provinces, formData.province])

  // Khi chọn tỉnh -> load quận
  useEffect(() => {
    if (!selectedProvinceCode) {
      setDistricts([])
      setWards([])
      setSelectedDistrictCode(null)
      return
    }
    ;(async () => {
      try {
        const res = await fetch(`${VN_API}/p/${selectedProvinceCode}?depth=2`)
        const data = await res.json()
        const ds = (data?.districts ?? []) as District[]
        const sorted = ds.sort((a,b)=>a.name.localeCompare(b.name, "vi"))
        setDistricts(sorted)
      } catch (e) {
        console.error("Load districts failed", e)
      }
    })()
  }, [selectedProvinceCode])

  // Đồng bộ tên quận -> code khi có districts hoặc khi tên thay đổi (sau hydrate)
  useEffect(() => {
    if (!districts.length) return
    if (!formData.district) return
    const found = districts.find(d => d.name === formData.district)
    setSelectedDistrictCode(found ? found.code : null)
  }, [districts, formData.district])

  // Khi chọn quận -> load phường
  useEffect(() => {
    if (!selectedDistrictCode) {
      setWards([])
      return
    }
    ;(async () => {
      try {
        const res = await fetch(`${VN_API}/d/${selectedDistrictCode}?depth=2`)
        const data = await res.json()
        const ws = (data?.wards ?? []) as Ward[]
        const sorted = ws.sort((a,b)=>a.name.localeCompare(b.name, "vi"))
        setWards(sorted)
      } catch (e) {
        console.error("Load wards failed", e)
      }
    })()
  }, [selectedDistrictCode])

  // handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked
      setFormData((prev) => ({ ...prev, [name]: checked }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = parseInt(e.target.value, 10)
    const found = provinces.find(p => p.code === code)
    setSelectedProvinceCode(Number.isNaN(code) ? null : code)
    setSelectedDistrictCode(null)
    setWards([])
    setFormData(prev => ({
      ...prev,
      province: found?.name ?? "",
      district: "",
      ward: ""
    }))
  }

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = parseInt(e.target.value, 10)
    const found = districts.find(d => d.code === code)
    setSelectedDistrictCode(Number.isNaN(code) ? null : code)
    setFormData(prev => ({
      ...prev,
      district: found?.name ?? "",
      ward: ""
    }))
  }

  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = parseInt(e.target.value, 10)
    const found = wards.find(w => w.code === code)
    setFormData(prev => ({ ...prev, ward: found?.name ?? "" }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // lấy token nếu có (UserID lấy từ token ở BE)
    const token = getToken()
    if (!token) { alert("Bạn cần đăng nhập."); return }
    const authHeaders = { Authorization: `Bearer ${token}` }

    // Validate bắt buộc
    if (!formData.fullName || !formData.phone || !formData.province || !formData.district || !formData.ward || !formData.address) {
      alert("Vui lòng điền đầy đủ thông tin nhận hàng.")
      return
    }

    // 1) Lưu Location (theo TÊN) => lấy locationId (❌ KHÔNG gửi Note)
    let locationId: number | null = null
    try {
      const res = await fetch(`${apiBase}/api/OrderAdd/location`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          ProvinceName: formData.province,
          DistrictName: formData.district,
          WardName: formData.ward,
        })
      })
      if (res.ok) {
        const json = await res.json()
        locationId = json.locationId ?? null
      } else {
        console.warn("Save location failed", await res.text())
      }
    } catch (err) {
      console.error("Save location error", err)
    }

    // 2) Lưu Address (cần token để lấy UserID trong BE)
    let addressId: number | null = null
    if (locationId) {
      try {
        const res = await fetch(`${apiBase}/api/OrderAdd/address`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
          body: JSON.stringify({
            LocationID: locationId,
            AddressDetail: formData.address,
            Description: formData.notes, // API vẫn hỗ trợ Description
          })
        })
        if (res.ok) {
          const json = await res.json()
          addressId = json.addressId ?? null
        } else {
          const txt = await res.text()
          console.warn("Save address failed", txt)
          if (res.status === 401) {
            alert("Bạn cần đăng nhập để lưu địa chỉ giao hàng.")
            return
          }
        }
      } catch (err) {
        console.error("Save address error", err)
      }
    }

    const payload = { ...formData, locationId, addressId, subtotal, shippingFee, grandTotal }
    localStorage.setItem(ORDER_INFO_KEY, JSON.stringify(payload))

    // chuyển bước thanh toán
    router.push("/cart/payment")
  }

  const handleBackToCart = () => {
    // dùng back nếu vào từ payment, hoặc push về /cart tùy luồng
    if (typeof window !== "undefined" && window.history.length > 1) window.history.back()
    else router.push("/cart")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-3xl mx-auto p-4">
        {/* Checkout Steps */}
        <div className="w-full bg-rose-50 p-4 mb-8 rounded-lg">
          <div className="flex justify-between items-center max-w-3xl mx-auto">
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-red-500 text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"/></svg>
                </div>
                <span className="text-sm mt-1 text-red-500">Giỏ hàng</span>
              </div>
              <div className="h-[2px] w-16 mx-2 bg-red-500"></div>
            </div>
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-red-500 text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>
                </div>
                <span className="text-sm mt-1 text-red-500">Thông tin đặt hàng</span>
              </div>
              <div className="h-[2px] w-16 mx-2 bg-gray-200"></div>
            </div>
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-gray-200">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/></svg>
                </div>
                <span className="text-sm mt-1 text-gray-500">Thanh toán</span>
              </div>
              <div className="h-[2px] w-16 mx-2 bg-gray-200"></div>
            </div>
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-gray-200">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                </div>
                <span className="text-sm mt-1 text-gray-500">Hoàn tất</span>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <button onClick={handleBackToCart} className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-8">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
          Quay lại giỏ hàng
        </button>

        {/* Info Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white p-6 rounded-lg">
            <h2 className="text-lg font-medium mb-4">Thông tin khách mua hàng</h2>
            <div className="flex gap-4 mb-4">
              <label className="flex items-center">
                <input type="radio" name="gender" value="anh" checked={formData.gender === "anh"} onChange={handleInputChange} className="mr-2" />
                Anh
              </label>
              <label className="flex items-center">
                <input type="radio" name="gender" value="chi" checked={formData.gender === "chi"} onChange={handleInputChange} className="mr-2" />
                Chị
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="Nhập họ tên" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent" required />
              <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Nhập số điện thoại" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent" required />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg">
            <h2 className="text-lg font-medium mb-4">Chọn cách nhận hàng</h2>
            <label className="flex items-center mb-4">
              <input type="radio" name="delivery" value="tannoi" defaultChecked className="mr-2" />
              Giao hàng tận nơi
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Province */}
              <select
                name="provinceCode"
                value={selectedProvinceCode ?? ""}
                onChange={handleProvinceChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              >
                <option value="">Chọn Tỉnh/Thành phố</option>
                {provinces.map(p => (
                  <option key={p.code} value={p.code}>{p.name}</option>
                ))}
              </select>

              {/* District */}
              <select
                name="districtCode"
                value={selectedDistrictCode ?? ""}
                onChange={handleDistrictChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
                disabled={!selectedProvinceCode}
              >
                <option value="">{selectedProvinceCode ? "Chọn Quận/Huyện" : "Chọn tỉnh trước"}</option>
                {districts.map(d => (
                  <option key={d.code} value={d.code}>{d.name}</option>
                ))}
              </select>

              {/* Ward */}
              <select
                name="wardCode"
                value={(wards.find(w => w.name === formData.ward)?.code) ?? ""}
                onChange={handleWardChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
                disabled={!selectedDistrictCode}
              >
                <option value="">{selectedDistrictCode ? "Chọn Phường/Xã" : "Chọn quận trước"}</option>
                {wards.map(w => (
                  <option key={w.code} value={w.code}>{w.name}</option>
                ))}
              </select>

              {/* Địa chỉ chi tiết */}
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Số nhà, tên đường"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
            </div>

            <div className="space-y-4 mt-4">
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="needInvoice"
                  checked={formData.needInvoice}
                  onChange={handleInputChange}
                  className="sr-only peer"
                />
                <div className="relative w-5 h-5 border rounded-sm peer-checked:bg-blue-500 peer-checked:border-blue-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 text-white top-0.5 left-0.5 hidden peer-checked:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="ml-2 text-gray-700">Xuất hoá đơn cho đơn hàng</span>
              </label>

              {formData.needInvoice && (
                <div className="transition-all duration-300 ease-in-out">
                  <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
                    <input type="text" name="companyName" value={formData.companyName} onChange={handleInputChange} placeholder="Tên công ty" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                    <input type="text" name="companyAddress" value={formData.companyAddress} onChange={handleInputChange} placeholder="Địa chỉ công ty" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input type="text" name="taxCode" value={formData.taxCode} onChange={handleInputChange} placeholder="Mã số thuế" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                      <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Email" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                    </div>
                  </div>
                </div>
              )}

              <input type="text" name="notes" value={formData.notes} onChange={handleInputChange} placeholder="Lưu ý, yêu cầu khác (Không bắt buộc)" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>

          {/* Dịch vụ giao hàng */}
          <div className="bg-white p-6 rounded-lg">
            <h2 className="text-lg font-medium mb-4">Dịch vụ giao hàng</h2>
            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input type="radio" name="shipping" value="standard" defaultChecked className="mr-2" />
                Giao hàng tiêu chuẩn
              </label>
              <span>{priceLoading ? "..." : (shippingFee === 0 ? "0đ" : VND(shippingFee))}</span>
            </div>
          </div>

          {/* Tổng kết đơn */}
          <div className="bg-white p-6 rounded-lg space-y-4">
            <div className="flex justify-between">
              <span>Phí vận chuyển:</span>
              {priceLoading ? (
                <span>...</span>
              ) : shippingFee === 0 ? (
                <span className="text-green-600">Miễn phí</span>
              ) : (
                <span>{VND(shippingFee)}</span>
              )}
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Tổng tiền:</span>
              <span className="text-red-500">{priceLoading ? "..." : VND(grandTotal)}</span>
            </div>
            {priceError && <div className="text-red-600 text-sm">{priceError}</div>}

            <button type="submit" className="block w-full bg-red-500 hover:bg-red-600 text-white text-center py-3 rounded-lg font-medium transition-colors">
              TIẾP TỤC
            </button>
            <p className="text-center text-sm text-gray-500">Bạn có thể chọn hình thức thanh toán sau khi đặt hàng</p>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  )
}
