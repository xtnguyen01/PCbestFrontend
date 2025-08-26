"use client"
import { useEffect, useState } from "react"
import Image from "next/image"
import { ChevronRight } from "lucide-react"

export default function CategorySlider() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const totalSlides = 2
  // Thêm trạng thái để theo dõi mục danh mục đang được hover
  const [hoveredCategoryIndex, setHoveredCategoryIndex] = useState<number | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides)
    }, 3000)
    return () => clearInterval(interval)
  }, [])
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }
  const categories = [
    {
      name: "Laptop",
      icon: (
        <svg width="20" height="20" viewBox="0 0 20 13" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M4.00002 1C3.44774 1 3.00002 1.44772 3.00002 2V8.5C3.00002 9.05229 3.44774 9.5 4.00002 9.5H16C16.5523 9.5 17 9.05229 17 8.5V2C17 1.44772 16.5523 1 16 1H4.00002ZM3.70002 0H10H16.3C16.7774 0 17.2353 0.184374 17.5728 0.512563C17.9104 0.840752 18.1 1.28587 18.1 1.75V8.75C18.1 9.21413 17.9104 9.65925 17.5728 9.98744C17.2353 10.3156 16.7774 10.5 16.3 10.5H3.70002C3.22263 10.5 2.7648 10.3156 2.42723 9.98744C2.08967 9.65925 1.90002 9.21413 1.90002 8.75V1.75C1.90002 1.28587 2.08967 0.840752 2.42723 0.512563C2.7648 0.184374 3.22263 0 3.70002 0Z"
            fill="currentcolor"
          ></path>
          <path d="M1 12L19 12" stroke="currentcolor" strokeLinecap="round"></path>
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu",
          items: [
            { name: "ASUS", href: "/danhmuc-boloc" },
            { name: "ACER", href: "/danhmuc-boloc" },
            { name: "MSI", href: "/danhmuc-boloc" },
            { name: "LENOVO", href: "/danhmuc-boloc" },
            { name: "DELL", href: "/danhmuc-boloc" },
            { name: "HP - Pavilion", href: "/danhmuc-boloc" },
            { name: "LG - Gram", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Giá bán",
          items: [
            { name: "Dưới 15 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 15 đến 20 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 20 triệu", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "CPU Intel - AMD",
          items: [
            { name: "Intel Core I3", href: "/danhmuc-boloc" },
            { name: "Intel Core I5", href: "/danhmuc-boloc" },
            { name: "Intel Core I7", href: "/danhmuc-boloc" },
            { name: "AMD Ryzen", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Nhu cầu sử dụng",
          items: [
            { name: "Đồ họa - Studio", href: "/danhmuc-boloc" },
            { name: "Học sinh - Sinh viên", href: "/danhmuc-boloc" },
            { name: "Mỏng nhẹ cao cấp", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Linh phụ kiện Laptop",
          items: [
            { name: "Ram laptop", href: "/danhmuc-boloc" },
            { name: "SSD laptop", href: "/danhmuc-boloc" },
            { name: "Ổ cứng di động", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Laptop ASUS",
          items: [
            { name: "ASUS OLED Series", href: "/danhmuc-boloc" },
            { name: "Vivobook Series", href: "/danhmuc-boloc" },
            { name: "Zenbook Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Laptop ACER",
          items: [
            { name: "Aspire Series", href: "/danhmuc-boloc" },
            { name: "Swift Series", href: "/danhmuc-boloc" },
            { name: "Predator Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Laptop MSI",
          items: [
            { name: "Modern Series", href: "/danhmuc-boloc" },
            { name: "Prestige Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Laptop Lenovo",
          items: [
            { name: "Thinkbook Series", href: "/danhmuc-boloc" },
            { name: "Ideapad Series", href: "/danhmuc-boloc" },
            { name: "Yoga Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Laptop Dell",
          items: [
            { name: "Vostro Series", href: "/danhmuc-boloc" },
            { name: "Latitude Series", href: "/danhmuc-boloc" },
            { name: "XPS Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Laptop AI",
          items: [],
        },
      ],
    },
    {
      name: "Laptop Gaming",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 6h16v10H4V6z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 18h20" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 3a3 3 0 110 6 3 3 0 010-6z" stroke="currentColor" />
          <path d="M17 5h1M14 8h1M11 5h1" stroke="currentColor" strokeLinecap="round" />
          <path d="M8 9V7h2V5h2v2h2v2h-2v2H10V9H8z" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu",
          items: [
            { name: "ACER / PREDATOR", href: "/danhmuc-boloc" },
            { name: "ASUS / ROG", href: "/danhmuc-boloc" },
            { name: "MSI", href: "/danhmuc-boloc" },
            { name: "LENOVO", href: "/danhmuc-boloc" },
            { name: "DELL", href: "/danhmuc-boloc" },
            { name: "GIGABYTE / AORUS", href: "/danhmuc-boloc" },
            { name: "HP", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Giá bán",
          items: [
            { name: "Dưới 20 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 20 đến 25 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 25 đến 30 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 30 triệu", href: "/danhmuc-boloc" },
            { name: "Gaming RTX 50 Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "ACER / PREDATOR",
          items: [
            { name: "Nitro Series", href: "/danhmuc-boloc" },
            { name: "Aspire Series", href: "/danhmuc-boloc" },
            { name: "Predator Series", href: "/danhmuc-boloc" },
            { name: "ACER RTX 50 Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "ASUS / ROG Gaming",
          items: [
            { name: "ROG Series", href: "/danhmuc-boloc" },
            { name: "TUF Series", href: "/danhmuc-boloc" },
            { name: "Zephyrus Series", href: "/danhmuc-boloc" },
            { name: "ASUS RTX 50 Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "MSI Gaming",
          items: [
            { name: "Titan GT Series", href: "/danhmuc-boloc" },
            { name: "Stealth GS Series", href: "/danhmuc-boloc" },
            { name: "Raider GE Series", href: "/danhmuc-boloc" },
            { name: "Vector GP Series", href: "/danhmuc-boloc" },
            { name: "Crosshair / Pulse GL Series", href: "/danhmuc-boloc" },
            { name: "Sword / Katana GF66 Series", href: "/danhmuc-boloc" },
            { name: "Cyborg / Thin GF Series", href: "/danhmuc-boloc" },
            { name: "MSI RTX 50 Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "LENOVO Gaming",
          items: [
            { name: "Legion Gaming", href: "/danhmuc-boloc" },
            { name: "LOQ Series", href: "/danhmuc-boloc" },
            { name: "RTX 50 Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Dell Gaming",
          items: [
            { name: "Dell Gaming G Series", href: "/danhmuc-boloc" },
            { name: "Alienware Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "HP Gaming",
          items: [
            { name: "HP Victus", href: "/danhmuc-boloc" },
            { name: "Hp Omen", href: "/danhmuc-boloc" },
            { name: "HP RTX 50 Series", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Cấu hình",
          items: [
            { name: "RTX 50 Series", href: "/danhmuc-boloc" },
            { name: "CPU Core Ultra", href: "/danhmuc-boloc" },
            { name: "CPU AMD", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Linh - Phụ kiện Laptop",
          items: [
            { name: "Ram laptop", href: "/danhmuc-boloc" },
            { name: "SSD laptop", href: "/danhmuc-boloc" },
            { name: "Ổ cứng di động", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "PC PCBEST",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="12" height="18" rx="1" stroke="currentColor" />
          <path d="M15 5h4a2 2 0 012 2v10a2 2 0 01-2 2h-4" stroke="currentColor" />
          <path d="M19 21h-6" stroke="currentColor" />
          <circle cx="7" cy="7" r="1" fill="currentColor" />
          <circle cx="7" cy="11" r="1" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "PC RTX 50 SERIES",
          items: [
            { name: "PC RTX 5090", href: "/danhmuc-boloc" },
            { name: "PC RTX 5080", href: "/danhmuc-boloc" },
            { name: "PC RTX 5070TI", href: "/danhmuc-boloc" },
            { name: "PC RTX 5070", href: "/danhmuc-boloc" },
            { name: "PC RTX 5060TI", href: "/danhmuc-boloc" },
            { name: "PC RTX 5060 (HOT)", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC HOT CHIẾN HÈ",
          items: [
            { name: "I5 - 5060 - chỉ từ 18tr", href: "/danhmuc-boloc" },
            { name: "I5 - 4060 - 17TR", href: "/danhmuc-boloc" },
            { name: "I5 - 3060 - 15TR", href: "/danhmuc-boloc" },
            { name: "I3 - 3050 - 11TR", href: "/danhmuc-boloc" },
            { name: "I3 - RX6500XT - 10TR", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC khuyến mãi KHỦNG",
          items: [
            { name: "BUILD PC TẶNG MÀN HÌNH 240HZ", href: "/danhmuc-boloc" },
            { name: "PCBEST x MSI - Tặng màn hình OLED", href: "/danhmuc-boloc" },
            { name: "PCBEST x CORSAIR - Tặng tản nhiệt 5TR", href: "/danhmuc-boloc" },
            { name: "PCBEST x ASUS - MAX SETTING", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC theo cấu hình VGA",
          items: [
            { name: "PC RTX 3050", href: "/danhmuc-boloc" },
            { name: "PC RX6500XT", href: "/danhmuc-boloc" },
            { name: "PC RTX 3060 (12GB)", href: "/danhmuc-boloc" },
            { name: "PC RTX 4060", href: "/danhmuc-boloc" },
            { name: "PC RTX 4070 Super", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "A.I PC - PCBEST",
          items: [
            { name: "PC PCBEST x ASUS - PBA", href: "/danhmuc-boloc" },
            { name: "PC PCBEST x MSI", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC theo CPU Intel",
          items: [
            { name: "PC Core I3", href: "/danhmuc-boloc" },
            { name: "PC Core I5", href: "/danhmuc-boloc" },
            { name: "PC Core I7", href: "/danhmuc-boloc" },
            { name: "PC Core I9", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC theo CPU Intel", // Lặp lại theo ảnh
          items: [
            { name: "PC Ultra 7", href: "/danhmuc-boloc" },
            { name: "PC Ultra 9", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC theo CPU AMD",
          items: [
            { name: "PC AMD R3", href: "/danhmuc-boloc" },
            { name: "PC AMD R5", href: "/danhmuc-boloc" },
            { name: "PC AMD R7", href: "/danhmuc-boloc" },
            { name: "PC AMD R9", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "PC Văn phòng",
          items: [
            { name: "Homework Athlon - Giá chỉ 3.990k", href: "/danhmuc-boloc" },
            { name: "Homework R3 - Giá chỉ 5.690k", href: "/danhmuc-boloc" },
            { name: "Homework I5 - Giá chỉ 5.690k", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Phần mềm bản quyền",
          items: [
            { name: "Window bản quyền - Chỉ từ 2.990k", href: "/danhmuc-boloc" },
            { name: "Office 365 bản quyền - Chỉ từ 990k", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Main, CPU, VGA",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="12" height="18" rx="1" stroke="currentColor" />
          <path d="M15 5h4a2 2 0 012 2v10a2 2 0 01-2 2h-4" stroke="currentColor" />
          <path d="M19 21h-6" stroke="currentColor" />
          <circle cx="7" cy="7" r="1" fill="currentColor" />
          <circle cx="7" cy="11" r="1" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "VGA RTX 50 SERIES",
          items: [
            { name: "RTX 5090", href: "/danhmuc-boloc" },
            { name: "RTX 5080", href: "/danhmuc-boloc" },
            { name: "RTX 5070TI", href: "/danhmuc-boloc" },
            { name: "RTX 5070", href: "/danhmuc-boloc" },
            { name: "RTX 5060TI", href: "/danhmuc-boloc" },
            { name: "RTX 5060", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "VGA (Trên 12 GB VRAM)",
          items: [
            { name: "RTX 4070 SUPER (12GB)", href: "/danhmuc-boloc" },
            { name: "RTX 4070TI SUPER (16GB)", href: "/danhmuc-boloc" },
            { name: "RTX 4080 SUPER (16GB)", href: "/danhmuc-boloc" },
            { name: "RTX 4090 SUPER (24GB)", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "VGA (Dưới 12 GB VRAM)",
          items: [
            { name: "RTX 3050", href: "/danhmuc-boloc" },
            { name: "RTX 3060 (12GB)", href: "/danhmuc-boloc" },
            { name: "RTX 4060 (8GB)", href: "/danhmuc-boloc" },
            { name: "RTX 3060 (8GB)", href: "/danhmuc-boloc" },
            { name: "GTX 1650 (4GB)", href: "/danhmuc-boloc" },
            { name: "GT / GT 1030 (2-4GB)", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "VGA - Card màn hình",
          items: [
            { name: "NVIDIA Quadro", href: "/danhmuc-boloc" },
            { name: "AMD Radeon", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Bo mạch chủ Intel",
          items: [
            { name: "Z890 (Mới)", href: "/danhmuc-boloc" },
            { name: "Z790", href: "/danhmuc-boloc" },
            { name: "B760", href: "/danhmuc-boloc" },
            { name: "H610", href: "/danhmuc-boloc" },
            { name: "X299X", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Bo mạch chủ AMD",
          items: [
            { name: "AMD X870 (Mới)", href: "/danhmuc-boloc" },
            { name: "AMD X670", href: "/danhmuc-boloc" },
            { name: "AMD X570", href: "/danhmuc-boloc" },
            { name: "AMD B650 (Mới)", href: "/danhmuc-boloc" },
            { name: "AMD B550", href: "/danhmuc-boloc" },
            { name: "AMD A320", href: "/danhmuc-boloc" },
            { name: "AMD TRX40", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "CPU - Bộ vi xử lý Intel",
          items: [
            { name: "CPU Intel Core Ultra Series 2", href: "/danhmuc-boloc" },
            { name: "CPU Intel 9", href: "/danhmuc-boloc" },
            { name: "CPU Intel 7", href: "/danhmuc-boloc" },
            { name: "CPU Intel 5", href: "/danhmuc-boloc" },
            { name: "CPU Intel 3", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "CPU - Bộ vi xử lý AMD",
          items: [
            { name: "CPU AMD Athlon", href: "/danhmuc-boloc" },
            { name: "CPU AMD R3", href: "/danhmuc-boloc" },
            { name: "CPU AMD R5", href: "/danhmuc-boloc" },
            { name: "CPU AMD R7", href: "/danhmuc-boloc" },
            { name: "CPU AMD R9", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Case, Nguồn, Tản",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="12" height="18" rx="1" stroke="currentColor" />
          <path d="M15 5h4a2 2 0 012 2v10a2 2 0 01-2 2h-4" stroke="currentColor" />
          <path d="M19 21h-6" stroke="currentColor" />
          <circle cx="7" cy="7" r="1" fill="currentColor" />
          <circle cx="7" cy="11" r="1" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Case - Theo hãng",
          items: [
            { name: "Case ASUS", href: "/danhmuc-boloc" },
            { name: "Case Corsair", href: "/danhmuc-boloc" },
            { name: "Case Lianli", href: "/danhmuc-boloc" },
            { name: "Case NZXT", href: "/danhmuc-boloc" },
            { name: "Case Irwin", href: "/danhmuc-boloc" },
            { name: "Case Thermaltake", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Case - Theo giá",
          items: [
            { name: "Dưới 1 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 1 triệu đến 2 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 2 triệu", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Nguồn - Theo Hãng",
          items: [
            { name: "Nguồn DeepCool", href: "/danhmuc-boloc" },
            { name: "Nguồn Corsair", href: "/danhmuc-boloc" },
            { name: "Nguồn NZXT", href: "/danhmuc-boloc" },
            { name: "Nguồn MSI", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Nguồn - Theo công suất",
          items: [
            { name: "Từ 400w - 500w", href: "/danhmuc-boloc" },
            { name: "Từ 500w - 600w", href: "/danhmuc-boloc" },
            { name: "Từ 700w - 800w", href: "/danhmuc-boloc" },
            { name: "Trên 1000w", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Phụ kiện PC",
          items: [
            { name: "Dây LED", href: "/danhmuc-boloc" },
            { name: "Dây rise - Dựng VGA", href: "/danhmuc-boloc" },
            { name: "Giá đỡ VGA", href: "/danhmuc-boloc" },
            { name: "Keo tản nhiệt", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Loại tản nhiệt",
          items: [
            { name: "Tản nhiệt AIO 240mm", href: "/danhmuc-boloc" },
            { name: "Tản nhiệt AIO 280mm", href: "/danhmuc-boloc" },
            { name: "Tản nhiệt AIO 360mm", href: "/danhmuc-boloc" },
            { name: "Tản nhiệt AIO 420mm", href: "/danhmuc-boloc" },
            { name: "Tản nhiệt khí", href: "/danhmuc-boloc" },
            { name: "Fan RGB", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Ổ cứng, RAM, Thẻ nhớ",
      icon: (
        <svg width="20" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 6h18v4c0 1-1 2-2 2H5c-1 0-2-1-2-2V6z" stroke="currentColor" />
          <path d="M3 12h18v4c0 1-1 2-2 2H5c-1 0-2-1-2-2v-4z" stroke="currentColor" />
          <path d="M6 6v4M10 6v4M14 6v4M18 6v4M6 12v4M10 12v4M14 12v4M18 12v4" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Dung lượng RAM",
          items: [
            { name: "8 GB", href: "/danhmuc-boloc" },
            { name: "16 GB", href: "/danhmuc-boloc" },
            { name: "32 GB", href: "/danhmuc-boloc" },
            { name: "64 GB", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Loại RAM",
          items: [
            { name: "DDR4", href: "/danhmuc-boloc" },
            { name: "DDR5", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Hãng RAM",
          items: [
            { name: "Corsair", href: "/danhmuc-boloc" },
            { name: "Kingston", href: "/danhmuc-boloc" },
            { name: "G.Skill", href: "/danhmuc-boloc" },
            { name: "PNY", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Dung lượng HDD",
          items: [
            { name: "HDD 1 TB", href: "/danhmuc-boloc" },
            { name: "HDD 2 TB", href: "/danhmuc-boloc" },
            { name: "HDD 4 TB - 6 TB", href: "/danhmuc-boloc" },
            { name: "HDD trên 8 TB", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Hãng HDD",
          items: [
            { name: "WesterDigital", href: "/danhmuc-boloc" },
            { name: "Seagate", href: "/danhmuc-boloc" },
            { name: "Toshiba", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Dung lượng SSD",
          items: [
            { name: "120GB - 128GB", href: "/danhmuc-boloc" },
            { name: "250GB - 256GB", href: "/danhmuc-boloc" },
            { name: "480GB - 512GB", href: "/danhmuc-boloc" },
            { name: "960GB - 1TB", href: "/danhmuc-boloc" },
            { name: "2TB", href: "/danhmuc-boloc" },
            { name: "Trên 2TB", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Hãng SSD",
          items: [
            { name: "Samsung", href: "/danhmuc-boloc" },
            { name: "Wester Digital", href: "/danhmuc-boloc" },
            { name: "Kingston", href: "/danhmuc-boloc" },
            { name: "Corsair", href: "/danhmuc-boloc" },
            { name: "PNY", href: "/danhmuc-boloc" },
            { name: "Xem tất cả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Thẻ nhớ / USB",
          items: [],
        },
        {
          title: "Ổ cứng di động",
          items: [],
        },
      ],
    },
    {
      name: "Loa, Micro, Webcam",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2z" stroke="currentColor" />
          <path d="M12 6a2 2 0 100 4 2 2 0 000-4zM12 14a2 2 0 100 4 2 2 0 000-4z" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu loa",
          items: [
            { name: "Edifier", href: "/danhmuc-boloc" },
            { name: "Razer", href: "/danhmuc-boloc" },
            { name: "Logitech", href: "/danhmuc-boloc" },
            { name: "SoundMax", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Kiểu Loa",
          items: [
            { name: "Loa vi tính", href: "/danhmuc-boloc" },
            { name: "Loa Bluetooth", href: "/danhmuc-boloc" },
            { name: "Loa Soundbar", href: "/danhmuc-boloc" },
            { name: "Loa mini", href: "/danhmuc-boloc" },
            { name: "Sub phụ (Loa trầm)", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Webcam",
          items: [
            { name: "Độ phân giải 4k", href: "/danhmuc-boloc" },
            { name: "Độ phân giải Full HD (1080p)", href: "/danhmuc-boloc" },
            { name: "Độ phân giải 720p", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Microphone",
          items: [{ name: "Micro HyperX", href: "/danhmuc-boloc" }],
        },
      ],
    },
    {
      name: "Màn hình",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" />
          <path d="M12 17v4M8 21h8" stroke="currentColor" strokeLinecap="round" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Hãng sản xuất",
          items: [
            { name: "LG", href: "/danhmuc-boloc" },
            { name: "Asus", href: "/danhmuc-boloc" },
            { name: "ViewSonic", href: "/danhmuc-boloc" },
            { name: "Dell", href: "/danhmuc-boloc" },
            { name: "Gigabyte", href: "/danhmuc-boloc" },
            { name: "AOC", href: "/danhmuc-boloc" },
            { name: "Acer", href: "/danhmuc-boloc" },
            { name: "HKC", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Hãng sản xuất",
          items: [
            { name: "MSI", href: "/danhmuc-boloc" },
            { name: "Lenovo", href: "/danhmuc-boloc" },
            { name: "Samsung", href: "/danhmuc-boloc" },
            { name: "Philips", href: "/danhmuc-boloc" },
            { name: "E-Dra", href: "/danhmuc-boloc" },
            { name: "Dahua", href: "/danhmuc-boloc" },
            { name: "KOORUI", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Giá tiền",
          items: [
            { name: "Dưới 5 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 5 triệu đến 10 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 10 triệu đến 20 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 20 triệu đến 30 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 30 triệu", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Độ Phân giải",
          items: [
            { name: "Màn hình Full HD", href: "/danhmuc-boloc" },
            { name: "Màn hình 2K 1440p", href: "/danhmuc-boloc" },
            { name: "Màn hình 4K UHD", href: "/danhmuc-boloc" },
            { name: "Màn hình 6K", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Tần số quét",
          items: [
            { name: "60Hz", href: "/danhmuc-boloc" },
            { name: "75Hz", href: "/danhmuc-boloc" },
            { name: "100Hz", href: "/danhmuc-boloc" },
            { name: "144Hz", href: "/danhmuc-boloc" },
            { name: "240Hz", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Màn hình cong",
          items: [
            { name: '24" Curved', href: "/danhmuc-boloc" },
            { name: '27" Curved', href: "/danhmuc-boloc" },
            { name: '32" Curved', href: "/danhmuc-boloc" },
            { name: 'Trên 32" Curved', href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Kích thước",
          items: [
            { name: 'Màn hình 22"', href: "/danhmuc-boloc" },
            { name: 'Màn hình 24"', href: "/danhmuc-boloc" },
            { name: 'Màn hình 27"', href: "/danhmuc-boloc" },
            { name: 'Màn hình 29"', href: "/danhmuc-boloc" },
            { name: 'Màn hình 32"', href: "/danhmuc-boloc" },
            { name: 'Màn hình Trên 32"', href: "/danhmuc-boloc" },
            { name: "Hỗ trợ giá treo (VESA)", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Màn hình đồ họa",
          items: [
            { name: 'Màn hình đồ họa 24"', href: "/danhmuc-boloc" },
            { name: 'Màn hình đồ họa 27"', href: "/danhmuc-boloc" },
            { name: 'Màn hình đồ họa 32"', href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Phụ kiện màn hình",
          items: [
            { name: "Giá treo màn hình", href: "/danhmuc-boloc" },
            { name: "Phụ kiện dây HDMI,DP,LAN", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Màn hình di động",
          items: [
            { name: "Full HD 1080p", href: "/danhmuc-boloc" },
            { name: "2K 1440p", href: "/danhmuc-boloc" },
            { name: "Có cảm ứng", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Bàn phím",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" />
          <rect x="5" y="8" width="3" height="2" fill="currentColor" />
          <rect x="10" y="8" width="3" height="2" fill="currentColor" />
          <rect x="15" y="8" width="3" height="2" fill="currentColor" />
          <rect x="5" y="14" width="13" height="2" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu",
          items: [
            { name: "AKKO", href: "/danhmuc-boloc" },
            { name: "AULA", href: "/danhmuc-boloc" },
            { name: "Dare-U", href: "/danhmuc-boloc" },
            { name: "Durgod", href: "/danhmuc-boloc" },
            { name: "Leobog", href: "/danhmuc-boloc" },
            { name: "Keychron", href: "/danhmuc-boloc" },
            { name: "FL-Esports", href: "/danhmuc-boloc" },
            { name: "Corsair", href: "/danhmuc-boloc" },
            { name: "E-Dra", href: "/danhmuc-boloc" },
            { name: "Cidoo", href: "/danhmuc-boloc" },
            { name: "Machenike", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Thương hiệu",
          items: [
            { name: "ASUS", href: "/danhmuc-boloc" },
            { name: "Logitech", href: "/danhmuc-boloc" },
            { name: "Razer", href: "/danhmuc-boloc" },
            { name: "Leopold", href: "/danhmuc-boloc" },
            { name: "Steelseries", href: "/danhmuc-boloc" },
            { name: "Rapoo", href: "/danhmuc-boloc" },
            { name: "VGN", href: "/danhmuc-boloc" },
            { name: "MadLions", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Giá tiền",
          items: [
            { name: "Dưới 1 triệu", href: "/danhmuc-boloc" },
            { name: "1 triệu - 2 triệu", href: "/danhmuc-boloc" },
            { name: "2 triệu - 3 triệu", href: "/danhmuc-boloc" },
            { name: "3 triệu - 4 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 4 triệu", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Kết nối",
          items: [
            { name: "Bluetooth", href: "/danhmuc-boloc" },
            { name: "Wireless", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Phụ kiện bàn phím cơ",
          items: [
            { name: "Keycaps", href: "/danhmuc-boloc" },
            { name: "Dwarf Factory", href: "/danhmuc-boloc" },
            { name: "Kê tay", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Bàn phím Rapid Trigger",
          items: [],
        },
      ],
    },
    {
      name: "Chuột + Lót chuột",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 3v6M12 22c3.866 0 7-3.582 7-8V9c0-4.418-3.134-8-7-8S5 4.582 5 9v5c0 4.418 3.134 8 7 8z"
            stroke="currentColor"
          />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu chuột",
          items: [
            { name: "Logitech", href: "/danhmuc-boloc" },
            { name: "Razer", href: "/danhmuc-boloc" },
            { name: "Corsair", href: "/danhmuc-boloc" },
            { name: "Pulsar", href: "/danhmuc-boloc" },
            { name: "Microsoft", href: "/danhmuc-boloc" },
            { name: "Dare U", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Thương hiệu chuột",
          items: [
            { name: "ASUS", href: "/danhmuc-boloc" },
            { name: "Steelseries", href: "/danhmuc-boloc" },
            { name: "Glorious", href: "/danhmuc-boloc" },
            { name: "Rapoo", href: "/danhmuc-boloc" },
            { name: "HyperX", href: "/danhmuc-boloc" },
            { name: "ATK", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Chuột theo giá tiền",
          items: [
            { name: "Dưới 500 nghìn", href: "/danhmuc-boloc" },
            { name: "Từ 500 nghìn - 1 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 1 triệu - 2 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 2 triệu - 3 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 3 triệu", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Loại Chuột",
          items: [
            { name: "Chuột chơi game", href: "/danhmuc-boloc" },
            { name: "Chuột văn phòng", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Logitech",
          items: [
            { name: "Logitech Gaming", href: "/danhmuc-boloc" },
            { name: "Logitech Văn phòng", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Thương hiệu lót chuột",
          items: [
            { name: "GEARVN", href: "/danhmuc-boloc" },
            { name: "ASUS", href: "/danhmuc-boloc" },
            { name: "Steelseries", href: "/danhmuc-boloc" },
            { name: "Dare-U", href: "/danhmuc-boloc" },
            { name: "Razer", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Các loại lót chuột",
          items: [
            { name: "Mềm", href: "/danhmuc-boloc" },
            { name: "Cứng", href: "/danhmuc-boloc" },
            { name: "Dày", href: "/danhmuc-boloc" },
            { name: "Mỏng", href: "/danhmuc-boloc" },
            { name: "Viền có led", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Lót chuột theo size",
          items: [
            { name: "Nhỏ", href: "/danhmuc-boloc" },
            { name: "Vừa", href: "/danhmuc-boloc" },
            { name: "Lớn", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Tai Nghe",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 14h2v4H3v-4zM19 14h2v4h-2v-4z" stroke="currentColor" />
          <path
            d="M3 18a2 2 0 002 2h2v-8H5a2 2 0 00-2 2v4zM21 18a2 2 0 01-2 2h-2v-8h2a2 2 0 012 2v4z"
            stroke="currentColor"
          />
          <path d="M5 14V9a7 7 0 0114 0v5" stroke="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu tai nghe",
          items: [
            { name: "ASUS", href: "/danhmuc-boloc" },
            { name: "HyperX", href: "/danhmuc-boloc" },
            { name: "Corsair", href: "/danhmuc-boloc" },
            { name: "Razer", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Thương hiệu tai nghe",
          items: [
            { name: "Steelseries", href: "/danhmuc-boloc" },
            { name: "Rapoo", href: "/danhmuc-boloc" },
            { name: "Logitech", href: "/danhmuc-boloc" },
            { name: "Edifier", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Tai nghe theo giá",
          items: [
            { name: "Tai nghe dưới 1 triệu", href: "/danhmuc-boloc" },
            { name: "Tai nghe 1 triệu đến 2 triệu", href: "/danhmuc-boloc" },
            { name: "Tai nghe 2 đến 3 triệu", href: "/danhmuc-boloc" },
            { name: "Tai nghe 3 đến 4 triệu", href: "/danhmuc-boloc" },
            { name: "Tai nghe trên 4 triệu", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Kiểu kết nối",
          items: [
            { name: "Tai nghe Wireless", href: "/danhmuc-boloc" },
            { name: "Tai nghe Bluetooth", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Kiểu tai nghe",
          items: [
            { name: "Tai nghe Over-ear", href: "/danhmuc-boloc" },
            { name: "Tai nghe Gaming In-ear", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Ghế - Bàn",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 22v-4M19 22v-4" stroke="currentColor" />
          <path
            d="M5 11v7h14v-7M5 11a2 2 0 012-2h10a2 2 0 012 2M5 11V6a2 2 0 012-2h10a2 2 0 012 2v5"
            stroke="currentColor"
          />
          <path d="M12 6v3" stroke="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Thương hiệu ghế Gaming",
          items: [
            { name: "Corsair", href: "/danhmuc-boloc" },
            { name: "Warrior", href: "/danhmuc-boloc" },
            { name: "E-DRA", href: "/danhmuc-boloc" },
            { name: "DXRacer", href: "/danhmuc-boloc" },
            { name: "Cougar", href: "/danhmuc-boloc" },
            { name: "AKRaing", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Thương hiệu ghế CTH",
          items: [
            { name: "Warrior", href: "/danhmuc-boloc" },
            { name: "Sihoo", href: "/danhmuc-boloc" },
            { name: "E-Dra", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Kiểu ghế",
          items: [
            { name: "Ghế Công thái học", href: "/danhmuc-boloc" },
            { name: "Ghế Gaming", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Bàn Gaming",
          items: [
            { name: "Bàn Gaming DXRacer", href: "/danhmuc-boloc" },
            { name: "Bàn Gaming E-Dra", href: "/danhmuc-boloc" },
            { name: "Bàn Gaming Warrior", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Bàn công thái học",
          items: [
            { name: "Bàn CTH Warrior", href: "/danhmuc-boloc" },
            { name: "Phụ kiện bàn ghế", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Giá tiền",
          items: [
            { name: "Dưới 5 triệu", href: "/danhmuc-boloc" },
            { name: "Từ 5 đến 10 triệu", href: "/danhmuc-boloc" },
            { name: "Trên 10 triệu", href: "/danhmuc-boloc" },
          ],
        },
      ],
    },
    {
      name: "Phụ kiện",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 7h5M7.5 4.5v5M11 2c3 0 8 1 10 10s-4 10-10 10-10-1-8-10 5-10 10-10z" stroke="currentColor" />
          <circle cx="14" cy="6" r="1" fill="currentColor" />
          <circle cx="16" cy="8" r="1" fill="currentColor" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Hub, sạc, cáp",
          items: [
            { name: "Hub chuyển đổi", href: "/danhmuc-boloc" },
            { name: "Dây cáp", href: "/danhmuc-boloc" },
            { name: "Cú sạc", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Quạt cầm tay, Quạt mini",
          items: [{ name: "Jisulife", href: "/danhmuc-boloc" }],
        },
        {
          title: "Phụ kiện Elgato",
          items: [],
        },
        {
          title: "Sạc dự phòng",
          items: [],
        },
      ],
    },
    {
      name: "Dịch vụ",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 4v3M12 4a3 3 0 100-3 3 3 0 000 3z" stroke="currentColor" strokeLinecap="round" />
          <path d="M19 7H5c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2z" stroke="currentColor" />
          <path d="M18 13v6c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2v-6M12 7v15" stroke="currentColor" strokeLinecap="round" />
        </svg>
      ),
      dropdownContent: [
        {
          title: "Dịch vụ",
          items: [
            { name: "Dịch vụ kỹ thuật tại nhà", href: "/danhmuc-boloc" },
            { name: "Dịch vụ sửa chữa", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Chính sách",
          items: [
            { name: "Chính sách & bảng giá thu VGA qua sử dụng", href: "/danhmuc-boloc" },
            { name: "Chính sách bảo hành", href: "/danhmuc-boloc" },
            { name: "Chính sách giao hàng", href: "/danhmuc-boloc" },
            { name: "Chính sách đổi trả", href: "/danhmuc-boloc" },
          ],
        },
        {
          title: "Build PC",
          items: [],
        },
      ],
    },
  ]
  return (
    <>
      <div className="header-content grid grid-cols-1 lg:grid-cols-[217px_1fr] items-start gap-3 max-w-[1220px] mx-auto px-2 sm:px-4 mt-2">
        <ul
          className="catalog-list bg-white rounded max-h-[500px] relative whitespace-nowrap hidden lg:block"
          onMouseLeave={() => setHoveredCategoryIndex(null)} // Reset hover state when mouse leaves the entire list
        >
          {categories.map((category, index) => (
            <li
              key={index}
              className="catalog-item py-2 hover:bg-accent hover:rounded hover:cursor-pointer" // Removed 'group relative' from here
              onMouseEnter={() => setHoveredCategoryIndex(index)} // Set hover state for this item
            >
              <a href="/danhmuc-boloc" className="catalog-item-link no-underline text-dark block w-full h-full">
                <div className="catalog-item-content flex items-center">
                  <div className="icon-danhmuc mx-2 flex items-center text-black">{category.icon}</div>
                  <span className="catalog-name text-black text-[13px]">{category.name}</span>
                  {category.dropdownContent && (
                    <ChevronRight className="ml-auto mr-2 h-4 w-4 text-gray-500" /> // Removed group-hover:text-black
                  )}
                </div>
              </a>
            </li>
          ))}
          {/* Render the single dropdown outside the map loop */}
          {hoveredCategoryIndex !== null && categories[hoveredCategoryIndex].dropdownContent && (
            <div className="absolute left-full ml-0.5 top-0 bg-white shadow-lg rounded-lg p-4 z-50 w-[965px] h-[500px] block">
              <div className="grid grid-cols-5 gap-x-8 gap-y-4">
                {categories[hoveredCategoryIndex].dropdownContent.map((column, colIndex) => (
                  <div key={colIndex} className="flex flex-col gap-2">
                    <h3 className="font-bold text-red-500 text-sm mb-2">{column.title}</h3>
                    <ul className="space-y-1">
                      {column.items.map((item, itemIndex) => (
                        <li key={itemIndex}>
                          <a
                            href={item.href}
                            className="text-gray-700 hover:text-red-500 text-xs block w-[170px] break-words whitespace-normal"
                          >
                            {item.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ul>
        {/* Main Banner Area - Using Grid System */}
        <div className="header-banner grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-3">
          {/* Left Side - Main Slider + Sub Sliders */}
          <div className="slider-section grid grid-cols-1 gap-3">
            {/* Main Slider - Maintains aspect ratio */}
            <div className="main-slider relative overflow-hidden aspect-[2/1] rounded-lg">
              <div className="list-slider w-full h-full" id="list-slider">
                <div
                  className={`slider-item h-full absolute top-0 left-0 transition-all duration-700 ease-in-out ${currentSlide === 0 ? "opacity-100 active effect" : "opacity-0"}`}
                >
                  <a className="slider-link block h-full" href="">
                    <Image
                      className="slider-img w-full h-full object-cover"
                      src="https://file.hstatic.net/200000722513/file/thang_03_laptop_gaming_banner_web_slider_800x400.jpg"
                      alt="Banner 1"
                      width={800}
                      height={400}
                    />
                  </a>
                </div>
                <div
                  className={`slider-item h-full absolute top-0 left-0 transition-all duration-700 ease-in-out ${currentSlide === 1 ? "opacity-100 active effect" : "opacity-0"}`}
                >
                  <a className="slider-link block h-full" href="">
                    <Image
                      className="slider-img w-full h-full object-cover"
                      src="https://file.hstatic.net/200000722513/file/banner_web_slider_800x400_1199a3adfc23489798d4163a97f3bc62.jpg"
                      alt="Banner 2"
                      width={800}
                      height={400}
                    />
                  </a>
                </div>
              </div>
              <div className="slider-control">
                <div
                  className="slider-icon left flex items-center h-full text-3xl sm:text-5xl px-[10px] absolute top-1/2 transform -translate-y-1/2 cursor-pointer text-white"
                  onClick={prevSlide}
                >
                  <i className="fas fa-angle-left"></i>
                </div>
                <div
                  className="slider-icon right flex items-center h-full text-3xl sm:text-5xl px-[10px] absolute top-1/2 transform -translate-y-1/2 cursor-pointer text-white right-0"
                  onClick={nextSlide}
                >
                  <i className="fas fa-angle-right"></i>
                </div>
              </div>
            </div>
            {/* Sub Slider - Grid for consistent scaling */}
            <div className="sub-slider grid grid-cols-2 gap-3">
              <a className="sub-slider-link1 aspect-[2/1]" href="">
                <Image
                  className="sub-slider-img w-full h-full object-cover rounded-lg"
                  src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-05.png"
                  alt="Sub Banner 1"
                  width={400}
                  height={200}
                />
              </a>
              <a className="sub-slider-link2 aspect-[2/1]" href="">
                <Image
                  className="sub-slider-img w-full h-full object-cover rounded-lg"
                  src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-04.png"
                  alt="Sub Banner 2"
                  width={400}
                  height={200}
                />
              </a>
            </div>
          </div>
          {/* Right Side - Sub Banner */}
          <div className="sub-banner hidden md:grid grid-cols-1 gap-3">
            <a className="sub-banner-link1 aspect-[2/1]" href="">
              <Image
                className="sub-banner-img w-full h-full object-cover rounded-lg"
                src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-01.png"
                alt="Side Banner 1"
                width={400}
                height={200}
              />
            </a>
            <a className="sub-banner-link2 aspect-[2/1]" href="">
              <Image
                className="sub-banner-img w-full h-full object-cover rounded-lg"
                src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-02.png"
                alt="Side Banner 2"
                width={400}
                height={200}
              />
            </a>
            <a className="sub-banner-link3 aspect-[2/1]" href="">
              <Image
                className="sub-banner-img w-full h-full object-cover rounded-lg"
                src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-03.png"
                alt="Side Banner 3"
                width={400}
                height={200}
              />
            </a>
          </div>
        </div>
      </div>
      {/* Bottom Banners - Responsive grid that scales down */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3 mb-6 max-w-[1220px] mx-auto px-2 sm:px-4">
        <a href="#" className="aspect-[2/1] hidden sm:block rounded-lg overflow-hidden">
          <Image
            className="w-full h-full object-cover"
            src="https://file.hstatic.net/200000722513/file/banner_500x250.jpg"
            alt="Bottom Banner 1"
            width={500}
            height={250}
          />
        </a>
        <a href="#" className="aspect-[2/1] hidden sm:block rounded-lg overflow-hidden">
          <Image
            className="w-full h-full object-cover"
            src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-08.png"
            alt="Bottom Banner 2"
            width={500}
            height={250}
          />
        </a>
        <a href="#" className="aspect-[2/1] hidden md:block rounded-lg overflow-hidden">
          <Image
            className="w-full h-full object-cover"
            src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-07.png"
            alt="Bottom Banner 3"
            width={500}
            height={250}
          />
        </a>
        <a href="#" className="aspect-[2/1] hidden md:block rounded-lg overflow-hidden">
          <Image
            className="w-full h-full object-cover"
            src="https://file.hstatic.net/200000722513/file/thang_02_layout_web_-06.png"
            alt="Bottom Banner 4"
            width={500}
            height={250}
          />
        </a>
      </div>
    </>
  )
}
