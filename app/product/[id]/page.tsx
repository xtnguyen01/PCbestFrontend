// app/product/[id]/page.tsx
"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Header from "../../user/header"
import Footer from "../../user/footer"
import { useToast } from "@/hooks/use-toast"
import { writeCartCounters, refreshCountersFromGuestStorage } from "@/lib/cart-counter"

// ====== API BASE & Guest key ======
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
const GUEST_KEY = "guest_cart"

// ===== Types khớp với API /api/Products/{id} =====
type ImageDto = {
  imageProductID: number
  imageUrl: string | null
  thumbnailUrl: string | null
  isPrimary: boolean
  displayOrder: number
}

type SpecDto = {
  specKeyID: number
  keyName: string
  value: string // "[chính]#@[chi tiết]"
}

type ProductDetailDto = {
  productID: number
  productName: string
  manufacturer?: string | null
  priceOriginal: number
  discountPercentage: number
  priceAfterDiscount: number
  description?: string | null
  images: ImageDto[]
  specs: SpecDto[]
}

// ===== Reviews =====
type Review = {
  id: number
  author: string
  rating: number
  date: string
  content: string
  pros?: string
  cons?: string
  likes: number
  userLiked: boolean
  verified: boolean
  adminReply?: {
    date: string
    content: string
  }
}

type NewReview = {
  rating: number
  content: string
  pros: string
  cons: string
  author: string
}

const VND = (v: number) =>
  (v ?? 0).toLocaleString("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 })

const WARRANTY_POOL = [12, 24, 36, 60]
const randomWarranty = () => WARRANTY_POOL[Math.floor(Math.random() * WARRANTY_POOL.length)]

// Lấy phần sau "#@" – nếu trống hoặc không có "#@" thì bỏ
const detailFromValue = (raw?: string | null) => {
  if (!raw) return null
  const idx = raw.indexOf("#@")
  if (idx < 0) return null
  const detail = raw.slice(idx + 2).trim()
  return detail.length ? detail : null
}

// ===== Auth & Cart helpers =====
function getAuth() {
  if (typeof window === "undefined") return { token: "", user: null as any }
  const token = localStorage.getItem("token") || ""
  const userStr = localStorage.getItem("user") || ""
  let user: any = null
  try {
    user = userStr ? JSON.parse(userStr) : null
  } catch {}
  return { token, user }
}

function addGuestItem(productId: number, quantity: number) {
  const raw = localStorage.getItem(GUEST_KEY)
  let arr: { productId: number; quantity: number }[] = []
  try {
    arr = raw ? JSON.parse(raw) : []
  } catch {}
  const found = arr.find((x) => x.productId === productId)
  if (found) found.quantity += quantity
  else arr.push({ productId, quantity })
  localStorage.setItem(GUEST_KEY, JSON.stringify(arr))
}

export default function ProductDetailPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { toast } = useToast()

  const [data, setData] = useState<ProductDetailDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<"specs" | "description" | "reviews">("specs")

  // ====== Gallery state ======
  const [images, setImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [scrollIndex, setScrollIndex] = useState(0)
  const itemWidth = 80
  const gap = 21
  const visibleItems = 6

  // ====== Lightbox state ======
  const [showLightbox, setShowLightbox] = useState(false)
  const [lightboxImageIndex, setLightboxImageIndex] = useState(0)
  const [zoomLevel, setZoomLevel] = useState(0.8)
  const [isDragging, setIsDragging] = useState(false)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [lastPanOffset, setLastPanOffset] = useState({ x: 0, y: 0 })
  const [isAnimating, setIsAnimating] = useState(false)
  const imageRef = useRef<HTMLDivElement>(null)

  // ====== Reviews (mock) ======
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 1,
      author: "Minh Tiến",
      rating: 5,
      date: "24-12-2024",
      content:
        "Máy chạy rất mượt, đóng gói cẩn thận. Được tặng 2 thanh RAM là có lắp vào máy chưa admin? Nếu mua thêm ổ cứng SSD thì có gắn vào dùm không? Hay phải tự mình gắn, còn cài Win nữa?",
      pros: "Hiệu năng tốt, đóng gói cẩn thận, tặng kèm RAM",
      cons: "Chưa rõ về dịch vụ lắp đặt",
      likes: 12,
      userLiked: false,
      verified: true,
      adminReply: {
        date: "26-12-2024",
        content:
          "Dạ RAM mới lúc lắp máy mình cho lắp luôn ạ, hoặc nếu Anh Minh Tiến có nhu cầu nâng cấp mình có thể nâng cấp ngay lúc lắp máy...",
      },
    },
    {
      id: 2,
      author: "Bảo Hoàng",
      rating: 5,
      date: "25-11-2024",
      content: "Lên tản nước AIO thì sao admin nhỉ? Máy chạy game rất ổn, nhiệt độ CPU luôn dưới 70 độ.",
      pros: "Hiệu năng gaming tốt, nhiệt độ ổn định",
      cons: "Muốn nâng cấp tản nhiệt",
      likes: 8,
      userLiked: true,
      verified: true,
      adminReply: {
        date: "26-11-2024",
        content: "Dạ được, Anh Bảo Hoàng tham khảo tản nước này nhé: Cooler Master ML240L Core ARGB White",
      },
    },
    {
      id: 3,
      author: "Thu Hà",
      rating: 4,
      date: "15-11-2024",
      content:
        "Máy đẹp, chạy mượt các game hiện tại. Tuy nhiên case hơi to so với mong đợi. Nhìn chung rất hài lòng với sản phẩm.",
      pros: "Thiết kế đẹp, hiệu năng tốt, chạy game mượt",
      cons: "Case hơi to",
      likes: 15,
      userLiked: false,
      verified: true,
    },
    {
      id: 4,
      author: "Văn Nam",
      rating: 5,
      date: "10-11-2024",
      content: "Lần đầu mua PC build sẵn và rất hài lòng. Giao hàng nhanh, đóng gói cẩn thận. Máy chạy rất ổn định.",
      pros: "Giao hàng nhanh, đóng gói tốt, ổn định",
      cons: "",
      likes: 6,
      userLiked: false,
      verified: true,
    },
    {
      id: 5,
      author: "Quang Minh",
      rating: 5,
      date: "05-11-2024",
      content: "Máy chạy rất tốt, render video nhanh hơn máy cũ rất nhiều. Đội ngũ tư vấn nhiệt tình.",
      pros: "Hiệu năng render tốt, tư vấn nhiệt tình",
      cons: "",
      likes: 9,
      userLiked: false,
      verified: true,
    },
  ])
  const [filterByStar, setFilterByStar] = useState(0)
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "highest" | "lowest" | "helpful">("newest")
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [hasMoreReviews, setHasMoreReviews] = useState(true)
  const [newReview, setNewReview] = useState<NewReview>({ rating: 0, content: "", pros: "", cons: "", author: "" })

  // ====== Fetch product ======
  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const url = `${API_BASE}/api/Products/${id}`
        const res = await fetch(url, { cache: "no-store" })
        if (!res.ok) throw new Error(await res.text().catch(() => "Load product failed"))
        const dto = (await res.json()) as ProductDetailDto
        if (!mounted) return

        setData(dto)

        // Build gallery: thumbnail (primary) trước, rồi các ảnh khác
        const ordered: string[] = []
        const primary =
          dto.images
            .filter((i) => i.isPrimary)
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((i) => i.thumbnailUrl || i.imageUrl)
            .find(Boolean) || null

        if (primary) ordered.push(primary)

        dto.images
          .filter((i) => !i.isPrimary)
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .forEach((i) => {
            const src = i.imageUrl || i.thumbnailUrl
            if (src && !ordered.includes(src)) ordered.push(src)
          })

        if (ordered.length === 0) ordered.push("/placeholder.svg")

        setImages(ordered)
        setCurrentImageIndex(0)
        setLightboxImageIndex(0)
      } catch (e: any) {
        setError(e?.message || "Load product failed")
      } finally {
        mounted && setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [id])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // ====== Price computed ======
  const priceBlock = useMemo(() => {
    const sale = data?.priceAfterDiscount ?? 0
    const orig = data?.priceOriginal ?? 0
    const pct =
      data?.discountPercentage != null
        ? Math.round(Number(data.discountPercentage))
        : orig > 0
        ? Math.max(0, Math.round((1 - sale / orig) * 100))
        : 0
    return { sale, orig, pct }
  }, [data])

  // ====== Gallery helpers ======
  const adjustScroll = (index: number) => {
    const totalItemWidth = itemWidth + gap
    const scrollPosition = index * totalItemWidth
    const visibleWidth = visibleItems * totalItemWidth
    if (scrollPosition < scrollIndex) setScrollIndex(Math.max(0, scrollPosition))
    else if (scrollPosition + totalItemWidth > scrollIndex + visibleWidth) {
      setScrollIndex(
        Math.min((images.length - visibleItems) * totalItemWidth, scrollPosition - visibleWidth + totalItemWidth),
      )
    }
  }
  const nextImage = () => {
    if (currentImageIndex < images.length - 1) {
      setCurrentImageIndex((i) => i + 1)
      adjustScroll(currentImageIndex + 1)
    }
  }
  const prevImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex((i) => i - 1)
      adjustScroll(currentImageIndex - 1)
    }
  }
  const scrollLeft = () => {
    const totalItemWidth = itemWidth + gap
    if (scrollIndex > 0) setScrollIndex(Math.max(0, scrollIndex - totalItemWidth))
  }
  const scrollRight = () => {
    const totalItemWidth = itemWidth + gap
    const maxScroll = Math.max(0, (images.length - visibleItems) * totalItemWidth)
    if (scrollIndex < maxScroll) setScrollIndex(Math.min(maxScroll, scrollIndex + totalItemWidth))
  }

  // ====== Lightbox controls ======
  const openLightbox = (index: number) => {
    setLightboxImageIndex(index)
    setZoomLevel(0.8)
    setPanOffset({ x: 0, y: 0 })
    setLastPanOffset({ x: 0, y: 0 })
    setShowLightbox(true)
    setIsAnimating(true)
    document.body.style.overflow = "hidden"
    setTimeout(() => setIsAnimating(false), 200)
  }
  const closeLightbox = () => {
    setIsAnimating(true)
    setTimeout(() => {
      setShowLightbox(false)
      setIsAnimating(false)
      setPanOffset({ x: 0, y: 0 })
      setLastPanOffset({ x: 0, y: 0 })
      document.body.style.overflow = "auto"
    }, 200)
  }
  const zoomIn = () => setZoomLevel((z) => Math.min(z + 0.3, 3))
  const zoomOut = () => setZoomLevel((z) => Math.max(z - 0.3, 0.5))
  const resetZoom = () => {
    setZoomLevel(0.8)
    setPanOffset({ x: 0, y: 0 })
    setLastPanOffset({ x: 0, y: 0 })
  }
  const nextLightboxImage = () => {
    if (isAnimating) return
    setLightboxImageIndex((prev) => (prev + 1) % images.length)
    resetZoom()
  }
  const prevLightboxImage = () => {
    if (isAnimating) return
    setLightboxImageIndex((prev) => (prev - 1 + images.length) % images.length)
    resetZoom()
  }

  // drag pan
  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomLevel <= 1) return
    setIsDragging(true)
    setDragStart({ x: e.clientX, y: e.clientY })
    e.preventDefault()
  }
  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || zoomLevel <= 1) return
    const dx = e.clientX - dragStart.x
    const dy = e.clientY - dragStart.y
    const maxPan = 200 * zoomLevel
    setPanOffset({
      x: Math.max(-maxPan, Math.min(maxPan, lastPanOffset.x + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, lastPanOffset.y + dy)),
    })
  }
  const onMouseUp = () => {
    if (!isDragging) return
    setIsDragging(false)
    setLastPanOffset(panOffset)
  }

  // ====== Reviews derived ======
  const totalReviews = reviews.length
  const averageRating =
    reviews.length > 0 ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : "0"
  const ratingDistribution = reviews.reduce(
    (acc, r) => ((acc[r.rating as 1 | 2 | 3 | 4 | 5]++, acc)),
    { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  )
  const filteredReviews = [...reviews]
    .filter((r) => (filterByStar ? r.rating === filterByStar : true))
    .sort((a, b) => {
      if (sortBy === "newest" || sortBy === "oldest") {
        const ad = new Date(a.date.split("-").reverse().join("-")).getTime()
        const bd = new Date(b.date.split("-").reverse().join("-")).getTime()
        return sortBy === "newest" ? bd - ad : ad - bd
      }
      if (sortBy === "highest") return b.rating - a.rating
      if (sortBy === "lowest") return a.rating - b.rating
      if (sortBy === "helpful") return b.likes - a.likes
      return 0
    })

  // ====== Specs rows from data.specs ======
  const specRows = useMemo(() => {
    if (!data) return []
    return data.specs
      .map((s) => {
        const detail = detailFromValue(s.value)
        if (!detail) return null
        return {
          key: s.keyName || "Thông số",
          value: detail,
          warranty: `${randomWarranty()} Tháng`,
        }
      })
      .filter(Boolean) as { key: string; value: string; warranty: string }[]
  }, [data])

  // ====== Helpers for reviews ======
  const toggleLike = (reviewId: number) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, likes: r.userLiked ? r.likes - 1 : r.likes + 1, userLiked: !r.userLiked }
          : r,
      ),
    )
  }

  const getRatingText = (rating: number) => {
    const texts: Record<number, string> = { 1: "Rất tệ", 2: "Tệ", 3: "Bình thường", 4: "Tốt", 5: "Rất tốt" }
    return texts[rating] || "Chọn đánh giá"
  }

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (newReview.rating === 0 || !newReview.content.trim() || !newReview.author.trim()) {
      toast({
        title: "Thiếu thông tin",
        description: "Vui lòng điền đầy đủ sao, nội dung và tên.",
        variant: "destructive",
      })
      return
    }
    const review: Review = {
      id: reviews.length + 1,
      author: newReview.author,
      rating: newReview.rating,
      date: new Date().toLocaleDateString("vi-VN"),
      content: newReview.content,
      pros: newReview.pros,
      cons: newReview.cons,
      likes: 0,
      userLiked: false,
      verified: false,
    }
    setReviews([review, ...reviews])
    setShowReviewForm(false)
    setNewReview({ rating: 0, content: "", pros: "", cons: "", author: "" })
    toast({
      title: "✅ Đã gửi đánh giá",
      description: "Cảm ơn bạn đã chia sẻ trải nghiệm!",
    })
  }

  // ====== ADD TO CART (tích hợp cập nhật counters) ======
  const handleAddToCart = async (qty = 1) => {
    if (!data) return
    const { token } = getAuth()
    try {
      if (token) {
        // 1) Thêm vào giỏ (user)
        const res = await fetch(`${API_BASE}/api/Cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId: data.productID, quantity: qty }),
        })
        if (!res.ok) throw new Error(await res.text().catch(() => "Add to cart failed"))

        // 2) Lấy lại giỏ hàng (list) để tính counters (distinct & totalQty)
        const res2 = await fetch(`${API_BASE}/api/Cart`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        if (!res2.ok) throw new Error(await res2.text().catch(() => "Load cart failed"))
        const items: Array<{ productID: number; quantity: number }> = await res2.json()

        // 3) Chuẩn hoá -> ghi counters + bắn event
        const normalized = (items || []).map((it) => ({
          id: Number(it.productID),
          quantity: Number(it.quantity) || 0,
        }))
        writeCartCounters(normalized)

        toast({
          title: "🛒 Thành công",
          description: `${data.productName} đã được thêm vào giỏ hàng.`,
          className: "border-2 bg-green-50"
        })
      } else {
        // Khách: cập nhật guest_cart -> làm tươi counters ngay
        addGuestItem(data.productID, qty)
        refreshCountersFromGuestStorage()
        toast({
          title: "🛒 Thành công",
          description: `${data.productName} đã được thêm vào giỏ hàng (khách).`,
          className: "border-2 bg-green-200"
        })
      }

      // Nếu muốn điều hướng sang /cart:
      // router.push("/cart")
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Có lỗi khi thêm vào giỏ hàng",
        variant: "destructive",
      })
    }
  }

  // ====== UI ======
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <span className="text-gray-500">
                <i className="fas fa-home mr-2" />
                Trang chủ / {data?.manufacturer || "Sản phẩm"} / {data?.productName || "Đang tải..."}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && <div className="text-center text-gray-500 py-10">Đang tải sản phẩm…</div>}
        {error && <div className="text-center text-red-600 py-10">{error}</div>}

        {!!data && (
          <>
            <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
              {/* Image gallery */}
              <div className="flex flex-col">
                <div className="relative bg-gray-100 border border-gray-300 rounded-lg flex justify-center h-[25rem]">
                  <div
                    onClick={() => openLightbox(currentImageIndex)}
                    className="w-full h-full flex items-center justify-center cursor-pointer"
                  >
                    <Image
                      src={images[currentImageIndex] || "/placeholder.svg"}
                      alt="Product image"
                      width={600}
                      height={600}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-2 shadow-lg z-10"
                  >
                    <i className="fas fa-chevron-left" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-2 shadow-lg z-10"
                  >
                    <i className="fas fa-chevron-right" />
                  </button>
                </div>

                {/* Slider thumbnails */}
                <div className="mt-4 overflow-hidden relative">
                  <div
                    className="flex transition-transform duration-300"
                    style={{ transform: `translateX(-${scrollIndex}px)` }}
                  >
                    {images.map((image, index) => (
                      <div
                        key={index}
                        onClick={() => openLightbox(index)}
                        className={`flex-shrink-0 rounded-lg overflow-hidden cursor-pointer ${
                          currentImageIndex === index ? "ring-2 ring-red-500" : ""
                        }`}
                        style={{ width: `${itemWidth}px`, height: `${itemWidth}px`, marginRight: `${gap}px` }}
                      >
                        <Image
                          src={image || "/placeholder.svg"}
                          alt={`Thumbnail ${index + 1}`}
                          width={itemWidth}
                          height={itemWidth}
                          className="w-full h-full object-cover"
                          onClick={(e) => {
                            e.preventDefault()
                            setCurrentImageIndex(index)
                            adjustScroll(index)
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={scrollLeft}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-lg z-10"
                  >
                    <i className="fas fa-chevron-left" />
                  </button>
                  <button
                    onClick={scrollRight}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-lg z-10"
                  >
                    <i className="fas fa-chevron-right" />
                  </button>
                </div>
              </div>

              {/* Product info */}
              <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">{data.productName}</h1>

                {/* Price block */}
                <div className="mt-3 flex items-end gap-3">
                  <div className="text-[32px] leading-none font-extrabold text-[#dc0000]">{VND(priceBlock.sale)}</div>
                  {priceBlock.orig > priceBlock.sale && (
                    <>
                      <div className="text-gray-400 line-through text-lg">{VND(priceBlock.orig)}</div>
                      <span className="inline-flex items-center px-2 py-1 rounded border border-[#E30019] bg-[#FFEDED] text-[#E30019] text-sm leading-none">
                        -{Math.max(0, priceBlock.pct)}%
                      </span>
                    </>
                  )}
                </div>

                {/* Promotions */}
                <div className="mt-6 bg-red-50 border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-red-600 font-medium">
                    <i className="fas fa-gift" />
                    Quà tặng
                  </div>
                  <div className="mt-2 space-y-2">
                    <p>Tặng kèm RAM V-Color Prism RGB White trị giá 890.000đ</p>
                  </div>
                </div>

                <div className="mt-6 bg-white rounded-lg p-4 border">
                  <h3 className="font-medium">Ưu đãi</h3>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-center gap-2">
                      <i className="fas fa-info-circle text-green-500" />
                      <span>Giảm ngay 200.000đ khi nâng cấp SSD</span>
                      <button className="text-blue-600 text-sm">Xem thêm</button>
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-info-circle text-green-500" />
                      <span>Giảm ngay 300.000đ khi mua thêm RAM</span>
                      <button className="text-blue-600 text-sm">Xem thêm</button>
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-info-circle text-green-500" />
                      <span>Giảm ngay 300.000đ khi mua Microsoft Office kèm PC</span>
                      <button className="text-blue-600 text-sm">Xem thêm</button>
                    </li>
                  </ul>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => handleAddToCart(1)}
                    className="w-full h-12 text-lg bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center"
                  >
                    <i className="fas fa-shopping-cart mr-2" /> Đặt hàng
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-16">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                  <button
                    onClick={() => setActiveTab("specs")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === "specs"
                        ? "border-red-500 text-red-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Thông số kỹ thuật
                  </button>
                  <button
                    onClick={() => setActiveTab("description")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === "description"
                        ? "border-red-500 text-red-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Mô tả
                  </button>
                  <button
                    onClick={() => setActiveTab("reviews")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === "reviews"
                        ? "border-red-500 text-red-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Đánh giá ({totalReviews})
                  </button>
                </nav>
              </div>

              <div className="mt-6">
                {/* Specs */}
                {activeTab === "specs" && (
                  <div className="bg-white rounded-lg border p-6">
                    <table className="w-full">
                      <tbody>
                        {specRows.map((row, i) => (
                          <tr key={i} className="border-b last:border-b-0">
                            <td className="py-4 w-1/4 font-medium text-blue-600">{row.key}</td>
                            <td className="py-4 w-1/2">{row.value}</td>
                            <td className="py-4 w-1/4 text-right">{row.warranty}</td>
                          </tr>
                        ))}
                        {specRows.length === 0 && (
                          <tr>
                            <td className="py-4 text-gray-500" colSpan={3}>
                              Chưa có thông số kỹ thuật.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Description */}
                {activeTab === "description" && (
                  <div className="bg-white rounded-lg border p-6">
                    <p className="whitespace-pre-line">{data.description || "Đang cập nhật..."}</p>
                  </div>
                )}

                {/* ===== Reviews (FULL UI) ===== */}
                {activeTab === "reviews" && (
                  <div className="bg-white rounded-lg border p-6">
                    {/* Summary */}
                    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 mb-8 pb-8 border-b">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-red-600 mb-2">{averageRating}/5</div>
                        <div className="flex items-center justify-center mb-2">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <i
                              key={i}
                              className={`fas fa-star text-2xl ${
                                i <= Math.floor(Number.parseFloat(averageRating))
                                  ? "text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="text-sm text-gray-500">{totalReviews} đánh giá & nhận xét</div>
                      </div>

                      <div className="flex-1 space-y-3 w-full lg:w-auto">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <div key={rating} className="flex items-center gap-3">
                            <span className="w-4 text-sm font-medium">{rating}</span>
                            <i className="fas fa-star text-yellow-400 text-sm" />
                            <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                                style={{
                                  width: `${
                                    totalReviews > 0
                                      ? (ratingDistribution[rating as 1 | 2 | 3 | 4 | 5] / totalReviews) * 100
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                            <span className="w-20 text-right text-sm text-gray-600">
                              {ratingDistribution[rating as 1 | 2 | 3 | 4 | 5]} đánh giá
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Filters & Sort */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setFilterByStar(0)}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                            filterByStar === 0
                              ? "bg-red-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          Tất cả
                        </button>
                        {[5, 4, 3, 2, 1].map((star) => (
                          <button
                            key={star}
                            onClick={() => setFilterByStar(star)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${
                              filterByStar === star
                                ? "bg-red-600 text-white"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                          >
                            <span>{star}</span>
                            <i className="fas fa-star text-xs" />
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Sắp xếp:</span>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as any)}
                          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        >
                          <option value="newest">Mới nhất</option>
                          <option value="oldest">Cũ nhất</option>
                          <option value="highest">Điểm cao nhất</option>
                          <option value="lowest">Điểm thấp nhất</option>
                          <option value="helpful">Hữu ích nhất</option>
                        </select>
                      </div>
                    </div>

                    {/* Review list */}
                    <div className="space-y-6">
                      {filteredReviews.map((review) => (
                        <div key={review.id} className="border-b pb-6 last:border-b-0">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {review.author.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{review.author}</span>
                                  {review.verified && (
                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                      <i className="fas fa-check-circle mr-1" />
                                      Đã mua hàng
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="flex items-center">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                      <i
                                        key={i}
                                        className={`fas fa-star text-sm ${
                                          i <= review.rating ? "text-yellow-400" : "text-gray-300"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-gray-500 text-sm">{review.date}</span>
                                </div>
                              </div>
                            </div>
                            <button className="text-gray-400 hover:text-gray-600">
                              <i className="fas fa-ellipsis-v" />
                            </button>
                          </div>

                          <div className="mb-4">
                            <p className="text-gray-800 leading-relaxed">{review.content}</p>

                            {(review.pros || review.cons) && (
                              <div className="mt-4 space-y-2">
                                {review.pros && (
                                  <div className="flex items-start gap-2">
                                    <i className="fas fa-thumbs-up text-green-500 mt-1 text-sm" />
                                    <div>
                                      <span className="font-medium text-green-700">Ưu điểm:</span>
                                      <span className="text-gray-700"> {review.pros}</span>
                                    </div>
                                  </div>
                                )}
                                {review.cons && (
                                  <div className="flex items-start gap-2">
                                    <i className="fas fa-thumbs-down text-red-500 mt-1 text-sm" />
                                    <div>
                                      <span className="font-medium text-red-700">Nhược điểm:</span>
                                      <span className="text-gray-700"> {review.cons}</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => toggleLike(review.id)}
                                className={`flex items-center gap-1 text-sm transition-colors ${
                                  review.userLiked ? "text-red-600" : "text-gray-500 hover:text-red-600"
                                }`}
                              >
                                <i className="fas fa-heart" />
                                <span>Hữu ích ({review.likes})</span>
                              </button>
                              <button className="text-gray-500 hover:text-gray-700 text-sm transition-colors">
                                <i className="fas fa-reply mr-1" />
                                Trả lời
                              </button>
                              <button className="text-gray-500 hover:text-gray-700 text-sm transition-colors">
                                <i className="fas fa-flag mr-1" />
                                Báo cáo
                              </button>
                            </div>
                          </div>

                          {review.adminReply && (
                            <div className="mt-4 bg-gray-50 p-4 rounded-lg border-l-4 border-red-500">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium text-red-600">
                                  <i className="fas fa-shield-alt mr-1" />
                                  Phản hồi từ Shop
                                </span>
                                <span className="text-gray-500 text-sm">{review.adminReply.date}</span>
                              </div>
                              <p className="text-gray-700">{review.adminReply.content}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Load more */}
                    {hasMoreReviews && (
                      <div className="text-center mt-8">
                        <button
                          onClick={() => setHasMoreReviews(false)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
                        >
                          <i className="fas fa-chevron-down mr-2" />
                          Xem thêm đánh giá
                        </button>
                      </div>
                    )}

                    {/* Write review */}
                    <div className="mt-8 pt-6 border-t">
                      <button
                        onClick={() => setShowReviewForm(true)}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                      >
                        <i className="fas fa-edit mr-2" />
                        Viết đánh giá của bạn
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* ===== Lightbox (giữ thanh thumbnail) ===== */}
      {showLightbox && (
        <div
          className={`fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50 transition-opacity duration-200 ${
            isAnimating ? "opacity-0" : "opacity-100"
          }`}
          onClick={closeLightbox}
        >
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {/* Toolbar */}
            <div className="absolute top-4 right-4 flex items-center gap-3 bg-black/50 rounded-lg p-2 z-30">
              <span className="text-white text-sm font-medium px-2">
                {lightboxImageIndex + 1} / {images.length}
              </span>
              <button onClick={(e) => (e.stopPropagation(), zoomOut())} className="text-white p-2 hover:text-gray-300">
                <i className="fas fa-search-minus" />
              </button>
              <button onClick={(e) => (e.stopPropagation(), zoomIn())} className="text-white p-2 hover:text-gray-300">
                <i className="fas fa-search-plus" />
              </button>
              <button onClick={(e) => (e.stopPropagation(), resetZoom())} className="text-white p-2 hover:text-gray-300">
                <i className="fas fa-undo" />
              </button>
              <button
                onClick={(e) => (e.stopPropagation(), closeLightbox())}
                className="text-white p-2 hover:text-gray-300"
              >
                <i className="fas fa-times" />
              </button>
            </div>

            {/* Prev/Next */}
            <button
              onClick={(e) => (e.stopPropagation(), prevLightboxImage())}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-white text-3xl bg-black/30 rounded-full p-3 z-30"
            >
              <i className="fas fa-chevron-left" />
            </button>
            <button
              onClick={(e) => (e.stopPropagation(), nextLightboxImage())}
              className="absolute right-6 top-1/2 -translate-y-1/2 text-white text-3xl bg-black/30 rounded-full p-3 z-30"
            >
              <i className="fas fa-chevron-right" />
            </button>

            {/* Ảnh chính */}
            <div
              className="flex items-center justify-center max-w-[70vw] max-h-[70vh] mb-32 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                ref={imageRef}
                className={`${zoomLevel > 1 ? "cursor-grab" : "cursor-zoom-in"} ${isDragging ? "cursor-grabbing" : ""}`}
                style={{
                  transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                  transition: isDragging ? "none" : "transform 0.2s ease-out",
                }}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
                onDoubleClick={(e) => {
                  e.stopPropagation()
                  zoomLevel > 1 ? resetZoom() : zoomIn()
                }}
              >
                <Image
                  src={images[lightboxImageIndex] || "/placeholder.svg"}
                  alt={`product-${lightboxImageIndex}`}
                  width={1200}
                  height={1200}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none"
                  draggable={false}
                />
              </div>
            </div>

            {/* Thumbnail strip luôn hiển thị */}
            <div
              className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-4xl px-6 z-30 pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex gap-3 justify-center overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setLightboxImageIndex(index)
                      resetZoom()
                    }}
                    className={`flex-shrink-0 w-20 h-20 border-2 rounded-lg overflow-hidden transition-all duration-200 ${
                      index === lightboxImageIndex ? "border-white shadow-lg scale-110" : "border-transparent hover:border-gray-400"
                    }`}
                    aria-label={`thumb-${index + 1}`}
                  >
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`thumb-${index + 1}`}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== Modal viết đánh giá ===== */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Viết đánh giá sản phẩm</h3>
                <button onClick={() => setShowReviewForm(false)} className="text-gray-400 hover:text-gray-600">
                  <i className="fas fa-times text-xl" />
                </button>
              </div>

              <form onSubmit={submitReview}>
                {/* Rating */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Đánh giá của bạn *</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: i })}
                        className={`text-2xl hover:text-yellow-400 transition-colors ${
                          i <= newReview.rating ? "text-yellow-400" : "text-gray-300"
                        }`}
                      >
                        <i className="fas fa-star" />
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-600">{getRatingText(newReview.rating)}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nội dung đánh giá *</label>
                  <textarea
                    value={newReview.content}
                    onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                  />
                </div>

                {/* Pros/Cons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ưu điểm</label>
                    <textarea
                      value={newReview.pros}
                      onChange={(e) => setNewReview({ ...newReview, pros: e.target.value })}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      placeholder="Những điểm tốt của sản phẩm..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nhược điểm</label>
                    <textarea
                      value={newReview.cons}
                      onChange={(e) => setNewReview({ ...newReview, cons: e.target.value })}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      placeholder="Những điểm cần cải thiện..."
                    />
                  </div>
                </div>

                {/* Name */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tên của bạn *</label>
                  <input
                    type="text"
                    value={newReview.author}
                    onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Nhập tên của bạn"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                  >
                    Gửi đánh giá
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
