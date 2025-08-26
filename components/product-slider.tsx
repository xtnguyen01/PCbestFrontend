"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Cpu,
  Monitor,
  HardDrive,
  Server,
  MemoryStick,
  Ruler,
  Gauge,
  Scan,
  PanelRight,
  Battery,
  Cable,
  Lightbulb,
  Mouse,
  Keyboard,
} from "lucide-react"

type IconKey =
  | "cpu" | "vga" | "main" | "ram" | "ssd"
  | "icd" | "hz" | "res" | "panel"
  | "pin" | "dây" | "led" | "dpi" | "keycap"
  | "mouse" | "keyboard"
  | "other"

interface ProductSpec {
  icon: IconKey
  label: string
}

interface ProductCard {
  id: number
  name: string
  image: string
  originalPrice: number
  salePrice: number
  discount: number
  rating: number
  reviews: number
  hasTag?: boolean
  tagImage?: string | null
  specs: ProductSpec[]
  // Thêm các field tồn kho có thể có từ API
  quantity?: number
  currentStock?: number
}

// ===== Chỉ để trang trí UI (không tác động API) =====
const pcCategories = ["PC I3", "PC I5", "PC I7", "PC I9", "PC R3", "PC R5", "PC R7", "PC R9"]
const laptopVendors = ["ASUS", "ACER", "MSI", "LENOVO", "GIGABYTE", "DELL"]
const laptopOfficeVendors = ["ASUS", "ACER", "LENOVO", "DELL", "HP", "MSI"]
const mouseBrands = ["Logitech", "Razer", "Asus", "Corsair", "Dare-U", "Rapoo"]
const keyboardBrands = ["Akko", "Asus", "Razer", "Logitech", "Leopold", "DareU"]
const monitorBrands = ["LG", "Asus", "ViewSonic", "Dell", "Gigabyte", "AOC", "Acer", "HKC"]

const VND = (v: number) =>
  v.toLocaleString("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 })

const pctLabel = (p: number) => `-${Math.max(0, Math.round(p))}%`

const fetchHomeCards = async (params: { type: string; limit?: number }) => {
  const qs = new URLSearchParams()
  qs.set("type", params.type)
  qs.set("limit", String(params?.limit ?? 24))
  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/home-cards?${qs.toString()}`
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error(await res.text().catch(() => "Load products failed"))
  const data = (await res.json()) as ProductCard[]

  // Chuẩn hoá dữ liệu + giới hạn số spec hiển thị
  return (data || []).map((p: any) => ({
    ...p,
    image: p.image || "/placeholder.svg",
    specs: Array.isArray(p.specs) ? p.specs.slice(0, 7) : [],
    // Gắn thêm stock (fallback 0 nếu không có)
    quantity: typeof p.quantity === "number" ? p.quantity : (typeof p.currentStock === "number" ? p.currentStock : 0),
  })) as ProductCard[]
}

const getSpecIcon = (iconType: IconKey) => {
  const cls = "w-3 h-3 text-gray-500"
  const icons: Record<IconKey, JSX.Element> = {
    cpu: <Cpu className={cls} />,
    vga: <Monitor className={cls} />,
    main: <Server className={cls} />,
    ram: <MemoryStick className={cls} />,
    ssd: <HardDrive className={cls} />,
    icd: <Ruler className={cls} />,     // kích thước (inch)
    hz: <Gauge className={cls} />,      // tần số quét
    res: <Scan className={cls} />,      // độ phân giải
    panel: <PanelRight className={cls} />, // tấm nền

    // Chuột
    pin: <Battery className={cls} />,   // pin
    dây: <Cable className={cls} />,     // dây
    led: <Lightbulb className={cls} />, // đèn led
    dpi: <Mouse className={cls} />,     // dpi

    // Bàn phím
    keycap: <Keyboard className={cls} />,
    mouse: <Mouse className={cls} />,
    keyboard: <Keyboard className={cls} />,

    other: <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-400 rounded" />,
  }
  return icons[iconType] ?? icons.other
}

type QueryType = "pc" | "laptop" | "laptop-office" | "mouse" | "keyboard" | "monitor"

export default function ProductSlider({
  title,
  queryType,
  limit = 24,
}: {
  title: string
  queryType: QueryType
  limit?: number
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(5)
  const [products, setProducts] = useState<ProductCard[]>([])
  const [loading, setLoading] = useState(true)

  // chip UI theo loại
  const chips = useMemo(() => {
    switch (queryType) {
      case "pc": return pcCategories
      case "laptop": return laptopVendors
      case "laptop-office": return laptopOfficeVendors
      case "mouse": return mouseBrands
      case "keyboard": return keyboardBrands
      case "monitor": return monitorBrands
      default: return []
    }
  }, [queryType])

  // sub-header theo loại
  const subHeader = useMemo(() => {
    switch (queryType) {
      case "pc":
        return { iconFill: "#FF3C53", text: "Trả góp 0%" }
      case "laptop":
        return { iconFill: "#FF3C53", text: "Miễn phí giao hàng" }
      case "laptop-office":
        return { iconFill: "#FF3C53", text: "Miễn phí giao hàng" }
      case "mouse":
        return { iconFill: "#FF3C53", text: "Giao hàng toàn quốc" }
      case "keyboard":
        return { iconFill: "#FF3C53", text: "Giao hàng toàn quốc" }
      case "monitor":
        return { iconFill: "#FF3C53", text: "Bảo hành 1 đổi 1" }
      default:
        return { iconFill: "#FF3C53", text: "" }
    }
  }, [queryType])

  // tiêu đề mặc định nếu caller quên truyền
  const resolvedTitle = useMemo(() => {
    if (title) return title
    switch (queryType) {
      case "pc": return "PC bán chạy"
      case "laptop": return "Laptop gaming bán chạy"
      case "laptop-office": return "Laptop văn phòng bán chạy"
      case "mouse": return "Chuột bán chạy"
      case "keyboard": return "Bàn phím bán chạy"
      case "monitor": return "Màn hình chính hãng"
      default: return "Sản phẩm nổi bật"
    }
  }, [title, queryType])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    setLoading(true)
    fetchHomeCards({ type: queryType, limit })
      .then((data) => {
        if (!signal.aborted) setProducts(data)
      })
      .catch(() => {
        if (!signal.aborted) setProducts([])
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false)
      })

    // Hủy request nếu unmount / effect rerun
    return () => controller.abort()
  }, [queryType, limit])

  // responsive
  useEffect(() => {
    const calculate = () => {
      if (window.innerWidth >= 1280) setItemsPerView(5)
      else if (window.innerWidth >= 1024) setItemsPerView(4)
      else if (window.innerWidth >= 768) setItemsPerView(3)
      else if (window.innerWidth >= 640) setItemsPerView(3)
      else setItemsPerView(2)
    }
    calculate()
    window.addEventListener("resize", calculate)
    return () => window.removeEventListener("resize", calculate)
  }, [])

  const maxIndex = Math.max(0, products.length - itemsPerView)
  const nextSlide = () => { if (currentIndex < maxIndex) setCurrentIndex((v) => v + 1) }
  const prevSlide = () => { if (currentIndex > 0) setCurrentIndex((v) => v - 1) }
  const getTransformValue = () => -currentIndex * (100 / itemsPerView)
  const skeletons = useMemo(() => Array.from({ length: itemsPerView }, (_, i) => i), [itemsPerView])

  return (
    <div className="max-w-[1220px] mx-auto pb-[1%] bg-white mt-4">
      {/* Desktop Header */}
      <div className="hidden lg:flex justify-between items-center py-4 px-4 bg-white">
        <div className="flex items-center">
          <div>
            <h2 className="cursor-pointer font-semibold text-xl leading-9 text-[#333] mb-0 whitespace-nowrap overflow-hidden">
              {resolvedTitle}
            </h2>
          </div>
          <div className="flex items-center">
            <h3 className="font-semibold leading-[22px] pl-[21px] m-0 ml-5 flex items-center relative before:content-[''] before:absolute before:top-0 before:bottom-0 before:left-0 before:my-auto before:w-[1px] before:h-[85%] before:bg-[#97999D]">
              <svg viewBox="0 0 22 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[22px] h-4 mr-2">
                <path
                  d="M18.5 4H16V2C16 0.9 15.1 0 14 0H2C0.9 0 0 0.9 0 2V11C0 12.1 0.9 13 2 13C2 14.66 3.34 16 5 16C6.66 16 8 14.66 8 13H14C14 14.66 15.34 16 17 16C18.66 16 20 14.66 20 13H21C21.55 13 22 12.55 22 12V8.67C22 8.24 21.86 7.82 21.6 7.47L19.3 4.4C19.11 4.15 18.81 4 18.5 4ZM5 14C4.45 14 4 13.55 4 13C4 12.45 4.55 12 5 12C5.55 12 6 12.45 6 13C6 13.55 5.55 14 5 14ZM18.5 5.5L20.46 8H16V5.5H18.5ZM17 14C16.45 14 16 13.55 16 13C16 12.45 16.45 12 17 12C17.55 12 18 12.45 18 13C18 13.55 17.55 14 17 14Z"
                  fill={subHeader.iconFill}
                ></path>
              </svg>
              <span className="text-lg text-black">{subHeader.text}</span>
            </h3>
          </div>
        </div>
        <div className="flex items-center">
          <div>
            <ul className="flex list-none m-0 p-0">
              {chips.map((c) => (
                <li key={c}>
                  <a
                    className="desktop-category cursor-pointer relative font-medium text-base leading-[22px] py-[5px] px-[13px] whitespace-nowrap text-[#333333] hover:text-[#FF3C53] transition-colors"
                    onClick={() => setCurrentIndex(0)}
                  >
                    {c}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <a className="cursor-pointer flex mr-5 items-center font-normal text-base leading-[22px] text-[#1982F9] hover:text-[#FF3C53] transition-colors">
              Xem tất cả
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden bg-white">
        <div className="flex justify-between items-center py-4 px-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-lg text-[#333] mb-0">{resolvedTitle}</h2>
          </div>
          <div>
            <a className="cursor-pointer flex items-center font-normal text-sm leading-[20px] text-[#1982F9] hover:text-[#FF3C53] transition-colors">
              Xem tất cả
            </a>
          </div>
        </div>

        {/* Chips trang trí */}
        <div className="px-3">
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c}
                className="category-btn px-3 py-2 rounded-md text-sm font-medium transition-colors bg-gray-100 text-[#333333] hover:bg-gray-200"
                onClick={() => setCurrentIndex(0)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Slider */}
      <div className="relative">
        {/* Prev */}
        <button
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="cursor-pointer absolute w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 top-1/2 -translate-y-1/2 border-none bg-[#ECECEC] z-[10] outline-none rounded-full p-0 inline-flex items-center justify-center transition-all duration-200 shadow-[0px_0px_4.80687px_rgba(0,0,0,0.2)] -left-1 sm:left-0 hover:bg-[#ddd] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg width="14" height="14" className="sm:w-[16px] sm:h-[16px] lg:w-[18px] lg:h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
            <polygon points="34.675,47.178 12.497,25 34.675,2.822 37.503,5.65 18.154,25 37.503,44.35"></polygon>
          </svg>
        </button>

        {/* Next */}
        <button
          onClick={nextSlide}
          disabled={currentIndex >= maxIndex}
          className="cursor-pointer absolute w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 top-1/2 -translate-y-1/2 border-none bg-[#ECECEC] z-[10] outline-none rounded-full p-0 inline-flex items-center justify-center transition-all duration-200 shadow-[0px_0px_4.80687px_rgba(0,0,0,0.2)] -right-1 sm:right-0 hover:bg-[#ddd] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg width="14" height="14" className="sm:w-[16px] sm:h-[16px] lg:w-[18px] lg:h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <polygon points="6.379,20.908 7.546,22.075 17.621,12 7.546,1.925 6.379,3.092 15.287,12"></polygon>
          </svg>
        </button>

        {/* Track */}
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-in-out gap-2 sm:gap-3 px-2 sm:px-3"
            style={{ transform: `translateX(${getTransformValue()}%)` }}
          >
            {/* Loading skeletons */}
            {loading &&
              skeletons.map((i) => (
                <div
                  key={`sk-${i}`}
                  className="bg-white border border-[#ddd] rounded-lg shadow-[0_2px_4px_rgba(0,0,0,0.1)] flex-[0_0_202px] sm:flex-[0_0_170px] md:flex-[0_0_180px] lg:flex-[0_0_230px] min-w-[160px] sm:min-w-[177px] md:min-w-[190px] lg:min-w-[230px] p-2 lg:p-[15px] relative mb-[10px]"
                >
                  <div className="w-full h-[180px] lg:h-[212px] bg-gray-100 rounded-lg animate-pulse" />
                  <div className="mt-3 h-4 bg-gray-100 rounded animate-pulse" />
                  <div className="mt-2 h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                  <div className="mt-4 h-8 bg-gray-100 rounded animate-pulse" />
                </div>
              ))}

            {!loading &&
              products.map((product) => {
                const stock = (product.quantity ?? product.currentStock ?? 0)
                const isOut = stock <= 0

                const CardInner = (
                  <>
                    <div className="relative">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        width={230}
                        height={212}
                        className={`w-full rounded-lg min-h-[120px] sm:min-h-[150px] md:min-h-[180px] lg:min-h-[212px] object-cover ${isOut ? "grayscale" : ""}`}
                      />

                      {/* Voucher/tag tạm ẩn */}
                      {false && product.hasTag && product.tagImage && (
                        <Image
                          src={product.tagImage || "/placeholder.svg"}
                          alt="Tag"
                          width={100}
                          height={62}
                          className="absolute bottom-0 left-0 w-[60px] sm:w-[80px] lg:w-[100px] h-auto max-w-none z-10"
                        />
                      )}

                      {/* Badge HẾT HÀNG */}
                      {isOut && (
                        <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] sm:text-xs font-bold px-2 py-1 rounded shadow">
                          HẾT HÀNG
                        </span>
                      )}
                    </div>

                    <div className="text-xs sm:text-sm font-bold my-2 lg:my-[10px] overflow-hidden text-ellipsis break-words line-clamp-2">
                      {product.name}
                    </div>

                    <div className="bg-[#ECECEC] rounded-lg p-1 sm:p-[7px] flex gap-[8px] max-w-full sm:max-w-[200px] my-2 sm:my-5 mx-auto flex-wrap">
                      {product.specs.map((spec, index) => (
                        <div key={index} className="flex items-center gap-[3px] sm:gap-[5px]">
                          {getSpecIcon(spec.icon)}
                          <span className="text-[#4b5563] font-[550] text-[10px] sm:text-xs">{spec.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="my-2 lg:my-[10px] text-sm sm:text-base lg:text-lg text-left">
                      <span className="line-through text-[#999] block text-[10px] sm:text-xs">
                        {VND(product.originalPrice)}
                      </span>
                      <div className="flex items-baseline gap-1 sm:gap-2 mt-1">
                        <span className="text-[#dc0000] text-sm sm:text-base font-bold">{VND(product.salePrice)}</span>
                        <span className="px-1 bg-[#FFEDED] rounded-[2px] text-[#E30019] border border-[#E30019] leading-3 sm:leading-4 text-[10px] sm:text-xs ml-1 sm:ml-[10px]">
                          {pctLabel(product.discount)}
                        </span>
                      </div>
                    </div>

                    <div className="my-2 lg:my-[10px] text-[#FF8A00] text-[10px] sm:text-xs text-left">
                      <span className="font-semibold">{(product.rating || 0).toFixed(1)} ★</span>
                      <span className="text-[#555] ml-[5px]">({product.reviews || 0} đánh giá)</span>
                    </div>
                  </>
                )

                const baseCardClass =
                  "cursor-pointer bg-white border border-[#ddd] rounded-lg shadow-[0_2px_4px_rgba(0,0,0,0.1)] " +
                  "flex-[0_0_202px] sm:flex-[0_0_170px] md:flex-[0_0_180px] lg:flex-[0_0_230px] " +
                  "min-w-[160px] sm:min-w-[177px] md:min-w-[190px] lg:min-w-[230px] " +
                  "p-2 lg:p-[15px] relative mb-[10px] hover:shadow-lg transition-shadow duration-300"

                // Nếu hết hàng: làm mờ + vô hiệu hoá click
                const disabledCls = isOut ? "opacity-60 pointer-events-none select-none" : ""

                return isOut ? (
                  <div key={product.id} className={`${baseCardClass} ${disabledCls}`} aria-disabled="true">
                    {CardInner}
                  </div>
                ) : (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    onClick={(e) => { /* bình thường */ }}
                    className={`${baseCardClass} ${disabledCls}`}
                  >
                    {CardInner}
                  </Link>
                )
              })}
          </div>
        </div>
      </div>
    </div>
  )
}
