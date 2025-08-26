"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"

interface Product {
  id: number
  name: string
  image: string
  originalPrice: string
  salePrice: string
  discount: string
  rating: number
  reviews: number
  hasTag?: boolean
  tagImage?: string
}

export default function FlashSale() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [countdown, setCountdown] = useState({
    days: 2,
    hours: 7,
    minutes: 23,
    seconds: 44,
  })

  const products: Product[] = [
    {
      id: 1,
      name: "PC GVN x MSI PROJECT ZERO WHITE (Intel i5-12400F)",
      image:
        "https://product.hstatic.net/200000722513/product/thumb_project_zero_c58860d9fa3a409294c17ab45f46f612_medium.png",
      originalPrice: "29.420.000đ",
      salePrice: "27.990.000đ",
      discount: "-5%",
      rating: 4.9,
      reviews: 45,
      hasTag: true,
      tagImage: "https://file.hstatic.net/200000722513/file/tag_bo_qua_5_trieu_d84af224989c45c5a17ca29544664be3.png",
    },
    {
      id: 2,
      name: "PC GVN x ASUS Back to Future",
      image:
        "https://product.hstatic.net/200000722513/product/pc_gvn_-_amd_-_a21_-_3_c71ab3cdd9bf45cb947b98f4561300b4_grande.png",
      originalPrice: "64.590.000đ",
      salePrice: "62.590.000đ",
      discount: "-3%",
      rating: 4.8,
      reviews: 30,
    },
    {
      id: 3,
      name: "PC GVN Intel i3-12100F",
      image:
        "https://product.hstatic.net/200000722513/product/pc_gvn_rx6600_-_3_762ba90a94904a50809a93355cd819a7_grande.png",
      originalPrice: "10.990.000đ",
      salePrice: "9.990.000đ",
      discount: "-9%",
      rating: 4.6,
      reviews: 20,
      hasTag: true,
      tagImage: "https://file.hstatic.net/200000722513/file/tag_bo_qua_8_trieu_e4b3c491bef24fb1a0e4ad9bbae4b0c6.png",
    },
    {
      id: 4,
      name: "PC GVN Intel i5-12400F/ VGA RX 6500XT (H610) (Powered by ASUS)",
      image:
        "https://product.hstatic.net/200000722513/product/pc_case_xigmatek_-_26_e36ac54740974ec88f65ca6eedfd10a2_grande.png",
      originalPrice: "12.990.000đ",
      salePrice: "11.990.000đ",
      discount: "-8%",
      rating: 4.7,
      reviews: 15,
    },
    {
      id: 5,
      name: "PC GVN x MSI PROJECT ZERO WHITE (Intel i5-12400F)",
      image:
        "https://product.hstatic.net/200000722513/product/thumb_project_zero_c58860d9fa3a409294c17ab45f46f612_medium.png",
      originalPrice: "29.420.000đ",
      salePrice: "27.990.000đ",
      discount: "-5%",
      rating: 4.9,
      reviews: 45,
      hasTag: true,
      tagImage: "https://file.hstatic.net/200000722513/file/tag_bo_qua_5_trieu_d84af224989c45c5a17ca29544664be3.png",
    },
    {
      id: 6,
      name: "PC GVN x ASUS Back to Future",
      image:
        "https://product.hstatic.net/200000722513/product/pc_gvn_-_amd_-_a21_-_3_c71ab3cdd9bf45cb947b98f4561300b4_grande.png",
      originalPrice: "64.590.000đ",
      salePrice: "62.590.000đ",
      discount: "-3%",
      rating: 4.8,
      reviews: 30,
    },
    {
      id: 7,
      name: "PC GVN Intel i3-12100F",
      image:
        "https://product.hstatic.net/200000722513/product/pc_gvn_rx6600_-_3_762ba90a94904a50809a93355cd819a7_grande.png",
      originalPrice: "10.990.000đ",
      salePrice: "9.990.000đ",
      discount: "-9%",
      rating: 4.6,
      reviews: 20,
      hasTag: true,
      tagImage: "https://file.hstatic.net/200000722513/file/tag_bo_qua_8_trieu_e4b3c491bef24fb1a0e4ad9bbae4b0c6.png",
    },
    {
      id: 8,
      name: "PC GVN Intel i5-12400F/ VGA RX 6500XT (H610) (Powered by ASUS)",
      image:
        "https://product.hstatic.net/200000722513/product/pc_case_xigmatek_-_26_e36ac54740974ec88f65ca6eedfd10a2_grande.png",
      originalPrice: "12.990.000đ",
      salePrice: "11.990.000đ",
      discount: "-8%",
      rating: 4.7,
      reviews: 15,
    },
  ]

  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        let { days, hours, minutes, seconds } = prev

        seconds--

        if (seconds < 0) {
          seconds = 59
          minutes--

          if (minutes < 0) {
            minutes = 59
            hours--

            if (hours < 0) {
              hours = 23
              days--

              if (days < 0) {
                clearInterval(timer)
                return prev
              }
            }
          }
        }

        return { days, hours, minutes, seconds }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Get products per slide based on screen size
  const getProductsPerSlide = () => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 1024 ? 4 : 3
    }
    return 4
  }

  const getMaxIndex = () => {
    const productsPerSlide = getProductsPerSlide()
    return Math.max(0, products.length - productsPerSlide)
  }

  const nextSlide = () => {
    const maxIndex = getMaxIndex()
    if (currentIndex < maxIndex) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const getTransformValue = () => {
    const productsPerSlide = getProductsPerSlide()
    const cardWidth = productsPerSlide === 4 ? 25.2 : 33.333
    return -currentIndex * cardWidth
  }

  return (
    <div className="max-w-[1220px] mx-auto px-2.5 mt-4">
      {/* Header Section */}
      <div className="flex justify-between items-center bg-gradient-to-b from-[#1ad0f7] to-[#2940B8] text-white p-[15px_20px] rounded-t-md">
        <div className="flex items-center gap-3 lg:gap-5 flex-1">
          {/* Countdown */}
          <div className="flex gap-1 flex-shrink-0">
            <div className="bg-white text-black p-[4px_8px] rounded min-w-[35px] text-center">
              <span className="text-xl font-bold">{countdown.days.toString().padStart(2, "0")}</span>
            </div>
            <div className="bg-white text-black p-[4px_8px] rounded min-w-[35px] text-center">
              <span className="text-xl font-bold">{countdown.hours.toString().padStart(2, "0")}</span>
            </div>
            <div className="bg-white text-black p-[4px_8px] rounded min-w-[35px] text-center">
              <span className="text-xl font-bold">{countdown.minutes.toString().padStart(2, "0")}</span>
            </div>
            <div className="bg-white text-black p-[4px_8px] rounded min-w-[35px] text-center">
              <span className="text-xl font-bold">{countdown.seconds.toString().padStart(2, "0")}</span>
            </div>
          </div>

          {/* Responsive Header Text */}
          <div className="relative flex items-center gap-2 italic font-black uppercase text-[#FFEE12] flex-1 min-w-0">
            <span className="text-xl lg:text-2xl flex-shrink-0">⚡</span>
            <span className="text-base sm:text-lg md:text-xl lg:text-2xl leading-tight whitespace-nowrap overflow-hidden text-ellipsis hidden md:block">
              MÁY BỘ PCBEST GIÁ CHỈ Từ 3.990.000Đ
            </span>
          </div>
        </div>
        <a
          href="#"
          className="text-white font-medium hover:text-[#ffd700] transition-colors duration-300 flex-shrink-0 ml-4"
        >
          Xem chi tiết ›
        </a>
      </div>

      {/* Products Section */}
      <div className="bg-[#296FFF] pb-[2%] relative">
        {/* Banner Image - Hidden on smaller screens */}
        <div className="absolute left-[15px] top-1.5 hidden xl:block z-[1]">
          <Image
            src="https://file.hstatic.net/200000722513/file/banner_399x357.png"
            alt="Promo"
            width={400}
            height={400}
            className="w-[400px] h-[400px] rounded-lg"
          />
        </div>

        {/* Slider Container */}
        <div className="relative xl:ml-[420px]">
          {/* Previous Button */}
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className="cursor-pointer absolute w-8 h-8 lg:w-10 lg:h-10 top-1/2 -translate-y-1/2 border-none bg-[#ECECEC] z-[11] outline-none rounded-full p-0 inline-flex items-center justify-center transition-all duration-200 shadow-[0px_0px_4.80687px_rgba(0,0,0,0.2)] -left-4 hover:bg-[#ddd] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="16"
              height="16"
              className="lg:w-[18px] lg:h-[18px]"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 50 50"
            >
              <polygon points="34.675,47.178 12.497,25 34.675,2.822 37.503,5.65 18.154,25 37.503,44.35"></polygon>
            </svg>
          </button>

          {/* Next Button */}
          <button
            onClick={nextSlide}
            disabled={currentIndex >= getMaxIndex()}
            className="cursor-pointer absolute w-8 h-8 lg:w-10 lg:h-10 top-1/2 -translate-y-1/2 border-none bg-[#ECECEC] z-[10] outline-none rounded-full p-0 inline-flex items-center justify-center transition-all duration-200 shadow-[0px_0px_4.80687px_rgba(0,0,0,0.2)] -right-4 hover:bg-[#ddd] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="16"
              height="16"
              className="lg:w-[18px] lg:h-[18px]"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <polygon points="6.379,20.908 7.546,22.075 17.621,12 7.546,1.925 6.379,3.092 15.287,12"></polygon>
            </svg>
          </button>

          {/* Products Slider */}
          <div className="overflow-hidden px-2">
            <div
              className="flex gap-3 transition-transform duration-800 ease-in-out pt-2 pb-1"
              style={{ transform: `translateX(${getTransformValue()}%)` }}
            >
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="flex-shrink-0 w-[calc(33.333%-8px)] lg:w-[calc(25%-10px)] bg-white border border-[#ddd] rounded-lg shadow-[0_2px_4px_rgba(0,0,0,0.1)] p-1.5 relative"
                >
                  <div className="relative">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt="Product Image"
                      width={300}
                      height={221}
                      className="w-full rounded-lg h-[150px] sm:h-[221px] object-contain lg:object-cover"
                    />
                    {product.hasTag && product.tagImage && (
                      <span className="absolute z-10 bottom-0 left-0 flex items-end min-h-0 h-[62px] min-w-[120px]">
                        <Image
                          src={product.tagImage || "/placeholder.svg"}
                          alt="Discount tag"
                          width={120}
                          height={62}
                          className="h-[40px] sm:h-[62px] w-[50%] sm:w-full"
                        />
                      </span>
                    )}
                  </div>
                  <div className="text-[15px] font-bold my-2.5 overflow-hidden line-clamp-2 break-words">
                    {product.name}
                  </div>
                  <div className="my-2.5 text-lg text-left">
                    <span className="line-through text-[#999] block text-sm">{product.originalPrice}</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-[#dc0000] text-lg font-bold">{product.salePrice}</span>
                      <span className="p-[0_4px] bg-[#FFEDED] rounded text-[#E30019] border border-[#E30019] leading-4 text-sm ml-2.5 hidden sm:block">
                        {product.discount}
                      </span>
                    </div>
                  </div>
                  <div className="my-2.5 text-[#f39c12] text-base text-left whitespace-nowrap">
                    <span className="rating text-xs sm:text-sm">{product.rating} ★</span>
                    <span className="text-[#555] text-xs sm:text-sm">({product.reviews} đánh giá)</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
