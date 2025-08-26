"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import {
  ImageIcon,
  Upload,
  Edit,
  Eye,
  Monitor,
  Smartphone,
  Tablet,
  Save,
  RotateCcw,
  Play,
  Square,
  Grid3X3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

interface BannerItem {
  id: string
  name: string
  image: string
  link: string
  title: string
  subtitle: string
  price?: string
  discount?: string
  status: "active" | "inactive"
  position: number
  buttonText?: string
  category?: string
}

export function MarketingBannersContent() {
  const [selectedBanner, setSelectedBanner] = useState<BannerItem | null>(null)
  const [editForm, setEditForm] = useState<BannerItem | null>(null)
  const [previewMode, setPreviewMode] = useState<"desktop" | "tablet" | "mobile">("desktop")
  const [currentSlide, setCurrentSlide] = useState(0)

  // Initialize all banner positions with 5 slider images
  const [banners, setBanners] = useState<{ [key: string]: BannerItem }>({
    // Main Slider (5 images)
    "slider-1": {
      id: "slider-1",
      name: "Slider 1",
      image: "/placeholder.svg?height=300&width=600",
      link: "/slider-1",
      title: "Slider Image 1",
      subtitle: "Hình ảnh slider thứ 1",
      status: "active",
      position: 0,
    },
    "slider-2": {
      id: "slider-2",
      name: "Slider 2",
      image: "/placeholder.svg?height=300&width=600",
      link: "/slider-2",
      title: "Slider Image 2",
      subtitle: "Hình ảnh slider thứ 2",
      status: "active",
      position: 0,
    },
    "slider-3": {
      id: "slider-3",
      name: "Slider 3",
      image: "/placeholder.svg?height=300&width=600",
      link: "/slider-3",
      title: "Slider Image 3",
      subtitle: "Hình ảnh slider thứ 3",
      status: "active",
      position: 0,
    },
    "slider-4": {
      id: "slider-4",
      name: "Slider 4",
      image: "/placeholder.svg?height=300&width=600",
      link: "/slider-4",
      title: "Slider Image 4",
      subtitle: "Hình ảnh slider thứ 4",
      status: "active",
      position: 0,
    },
    "slider-5": {
      id: "slider-5",
      name: "Slider 5",
      image: "/placeholder.svg?height=300&width=600",
      link: "/slider-5",
      title: "Slider Image 5",
      subtitle: "Hình ảnh slider thứ 5",
      status: "active",
      position: 0,
    },
    // Positions 1-2: Top right vertical
    "pos-1": {
      id: "pos-1",
      name: "Banner Vị Trí 1",
      image: "/placeholder.svg?height=120&width=200",
      link: "/position-1",
      title: "Position 1",
      subtitle: "Banner phía trên bên phải",
      status: "active",
      position: 1,
    },
    "pos-2": {
      id: "pos-2",
      name: "Banner Vị Trí 2",
      image: "/placeholder.svg?height=120&width=200",
      link: "/position-2",
      title: "Position 2",
      subtitle: "Banner phía trên bên phải",
      status: "active",
      position: 2,
    },
    // Positions 3-5: Below slider row
    "pos-3": {
      id: "pos-3",
      name: "Banner Vị Trí 3",
      image: "/placeholder.svg?height=100&width=200",
      link: "/position-3",
      title: "Position 3",
      subtitle: "Banner dưới slider bên phải",
      status: "active",
      position: 3,
    },
    "pos-4": {
      id: "pos-4",
      name: "Banner Vị Trí 4",
      image: "/placeholder.svg?height=100&width=200",
      link: "/position-4",
      title: "Position 4",
      subtitle: "Banner dưới slider giữa",
      status: "active",
      position: 4,
    },
    "pos-5": {
      id: "pos-5",
      name: "Banner Vị Trí 5",
      image: "/placeholder.svg?height=100&width=200",
      link: "/position-5",
      title: "Position 5",
      subtitle: "Banner dưới slider trái",
      status: "active",
      position: 5,
    },
    // Positions 6-9: Middle horizontal row
    "pos-6": {
      id: "pos-6",
      name: "Banner Vị Trí 6",
      image: "/placeholder.svg?height=100&width=250",
      link: "/position-6",
      title: "Position 6",
      subtitle: "Banner ngang giữa",
      status: "active",
      position: 6,
    },
    "pos-7": {
      id: "pos-7",
      name: "Banner Vị Trí 7",
      image: "/placeholder.svg?height=100&width=250",
      link: "/position-7",
      title: "Position 7",
      subtitle: "Banner ngang giữa",
      status: "active",
      position: 7,
    },
    "pos-8": {
      id: "pos-8",
      name: "Banner Vị Trí 8",
      image: "/placeholder.svg?height=100&width=250",
      link: "/position-8",
      title: "Position 8",
      subtitle: "Banner ngang giữa",
      status: "active",
      position: 8,
    },
    "pos-9": {
      id: "pos-9",
      name: "Banner Vị Trí 9",
      image: "/placeholder.svg?height=100&width=250",
      link: "/position-9",
      title: "Position 9",
      subtitle: "Banner ngang giữa",
      status: "active",
      position: 9,
    },
    // Position 10: Left square
    "pos-10": {
      id: "pos-10",
      name: "Banner Vị Trí 10",
      image: "/placeholder.svg?height=200&width=200",
      link: "/position-10",
      title: "Position 10",
      subtitle: "Banner vuông trái",
      status: "active",
      position: 10,
    },
    // Positions 11-12: Wide banners
    "pos-11": {
      id: "pos-11",
      name: "Banner Vị Trí 11",
      image: "/placeholder.svg?height=120&width=400",
      link: "/position-11",
      title: "Position 11",
      subtitle: "Banner rộng",
      status: "active",
      position: 11,
    },
    "pos-12": {
      id: "pos-12",
      name: "Banner Vị Trí 12",
      image: "/placeholder.svg?height=120&width=400",
      link: "/position-12",
      title: "Position 12",
      subtitle: "Banner rộng",
      status: "active",
      position: 12,
    },
    // Positions 13-15: Bottom row
    "pos-13": {
      id: "pos-13",
      name: "Banner Vị Trí 13",
      image: "/placeholder.svg?height=200&width=400",
      link: "/position-13",
      title: "Position 13",
      subtitle: "Banner lớn cuối",
      status: "active",
      position: 13,
    },
    "pos-14": {
      id: "pos-14",
      name: "Banner Vị Trí 14",
      image: "/placeholder.svg?height=95&width=200",
      link: "/position-14",
      title: "Position 14",
      subtitle: "Banner nhỏ cuối",
      status: "active",
      position: 14,
    },
    "pos-15": {
      id: "pos-15",
      name: "Banner Vị Trí 15",
      image: "/placeholder.svg?height=95&width=200",
      link: "/position-15",
      title: "Position 15",
      subtitle: "Banner nhỏ cuối",
      status: "active",
      position: 15,
    },
  })

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % 5)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + 5) % 5)
  }

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  const handleEditBanner = (banner: BannerItem) => {
    setSelectedBanner(banner)
    setEditForm({ ...banner })
  }

  const handleFormChange = (field: keyof BannerItem, value: string | boolean) => {
    if (!editForm) return
    setEditForm((prev) =>
      prev
        ? {
            ...prev,
            [field]: field === "status" ? (value ? "active" : "inactive") : value,
          }
        : null,
    )
  }

  const handleFormImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && editForm) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        setEditForm((prev) => (prev ? { ...prev, image: imageUrl } : null))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveChanges = () => {
    if (!editForm || !selectedBanner) return
    setBanners((prev) => ({
      ...prev,
      [editForm.id]: editForm,
    }))
    setSelectedBanner(null)
    setEditForm(null)
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>, bannerId: string) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        setBanners((prev) => ({
          ...prev,
          [bannerId]: { ...prev[bannerId], image: imageUrl },
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const BannerCard = ({ banner, isLarge = false }: { banner: BannerItem; isLarge?: boolean }) => (
    <Card className="group hover:shadow-lg transition-all duration-200 border-gray-200 bg-white relative overflow-hidden">
      <CardContent className="p-3">
        <div className="relative mb-3">
          <img
            src={banner.image || "/placeholder.svg"}
            alt={banner.name}
            className={`w-full object-cover rounded-lg ${isLarge ? "h-24" : "h-16"} bg-gray-100 shadow-sm`}
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-lg flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
              <Button size="sm" variant="secondary" className="h-7 px-2 text-xs">
                <Eye className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="h-7 px-2 text-xs"
                onClick={() => handleEditBanner(banner)}
              >
                <Edit className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <Badge
            className={`absolute top-1 right-1 text-xs px-2 py-1 ${
              banner.status === "active" ? "bg-green-500 hover:bg-green-600" : "bg-gray-500 hover:bg-gray-600"
            }`}
          >
            {banner.status === "active" ? "ON" : "OFF"}
          </Badge>
          {banner.position > 0 && (
            <Badge className="absolute top-1 left-1 text-xs px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white font-bold">
              {banner.position}
            </Badge>
          )}
        </div>
        <div className="space-y-2">
          <h4 className="font-medium text-sm truncate text-gray-800">{banner.name}</h4>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{banner.subtitle}</span>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, banner.id)}
              />
              <Button size="sm" variant="outline" className="h-6 px-2 text-xs hover:bg-blue-50 bg-transparent">
                <Upload className="h-3 w-3" />
              </Button>
            </label>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const PreviewSection = () => {
    const getPreviewClass = () => {
      switch (previewMode) {
        case "mobile":
          return "max-w-sm mx-auto"
        case "tablet":
          return "max-w-3xl mx-auto"
        default:
          return "max-w-6xl mx-auto"
      }
    }

    const currentSliderImage = banners[`slider-${currentSlide + 1}`]?.image || "/placeholder.svg"

    return (
      <div className={`${getPreviewClass()} bg-white rounded-xl overflow-hidden border shadow-sm`}>
        <div className="p-6 space-y-4">
          {/* Top Section: Gray sidebar + Main Slider + Positions 1-2 + Positions 3-5 */}
          <div className="flex gap-4 h-80">
            {/* Gray sidebar (left) */}
            <div className="w-32 bg-gray-300 rounded-lg"></div>

            {/* Center area with main slider and below banners */}
            <div className="flex-1 space-y-2">
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-48 flex items-center justify-center">
                <img
                  src={currentSliderImage || "/placeholder.svg"}
                  alt={`Slider ${currentSlide + 1}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">Slider {currentSlide + 1}/5</span>
                </div>

                {/* Navigation arrows */}
                <button
                  onClick={prevSlide}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextSlide}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* Slide indicators */}
                <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <button
                      key={index}
                      onClick={() => goToSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        currentSlide === index ? "bg-white" : "bg-white bg-opacity-50"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Below slider: Positions 5, 4, 3 (left to right) */}
              <div className="flex gap-2 h-28">
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <div className="relative bg-red-500 rounded-lg overflow-hidden flex items-center justify-center">
                    <span className="text-white font-bold text-lg">5</span>
                    <img
                      src={banners["pos-5"]?.image || "/placeholder.svg"}
                      alt="Position 5"
                      className="absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                  </div>
                  <div className="relative bg-red-500 rounded-lg overflow-hidden flex items-center justify-center">
                    <span className="text-white font-bold text-lg">4</span>
                    <img
                      src={banners["pos-4"]?.image || "/placeholder.svg"}
                      alt="Position 4"
                      className="absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                  </div>
                </div>
                <div className="w-32">
                  <div className="relative bg-red-500 rounded-lg overflow-hidden h-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">3</span>
                    <img
                      src={banners["pos-3"]?.image || "/placeholder.svg"}
                      alt="Position 3"
                      className="absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right vertical: Positions 1, 2 */}
            <div className="w-32 space-y-2">
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-24 flex items-center justify-center">
                <span className="text-white font-bold text-lg">1</span>
                <img
                  src={banners["pos-1"]?.image || "/placeholder.svg"}
                  alt="Position 1"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-24 flex items-center justify-center">
                <span className="text-white font-bold text-lg">2</span>
                <img
                  src={banners["pos-2"]?.image || "/placeholder.svg"}
                  alt="Position 2"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
            </div>
          </div>

          {/* Middle 4 Horizontal Banners: Positions 9, 8, 7, 6 */}
          <div className="grid grid-cols-4 gap-3">
            {[9, 8, 7, 6].map((pos) => (
              <div
                key={pos}
                className="relative bg-red-500 rounded-lg overflow-hidden h-16 flex items-center justify-center"
              >
                <span className="text-white font-bold text-lg">{pos}</span>
                <img
                  src={banners[`pos-${pos || "/placeholder.svg"}`]?.image || "/placeholder.svg"}
                  alt={`Position ${pos}`}
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
            ))}
          </div>

          {/* Lower Middle: Position 10 + Right Gray Area */}
          <div className="flex gap-4">
            <div className="w-32">
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-32 flex items-center justify-center">
                <span className="text-white font-bold text-lg">10</span>
                <img
                  src={banners["pos-10"]?.image || "/placeholder.svg"}
                  alt="Position 10"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
            </div>
            <div className="flex-1 bg-gray-300 rounded-lg h-32"></div>
          </div>

          {/* Bottom First Row: Positions 11, 12 */}
          <div className="grid grid-cols-2 gap-4">
            {[11, 12].map((pos) => (
              <div
                key={pos}
                className="relative bg-red-500 rounded-lg overflow-hidden h-20 flex items-center justify-center"
              >
                <span className="text-white font-bold text-lg">{pos}</span>
                <img
                  src={banners[`pos-${pos || "/placeholder.svg"}`]?.image || "/placeholder.svg"}
                  alt={`Position ${pos}`}
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
            ))}
          </div>

          {/* Bottom Second Row: Position 13 + Positions 14, 15 */}
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-32 flex items-center justify-center">
                <span className="text-white font-bold text-lg">13</span>
                <img
                  src={banners["pos-13"]?.image || "/placeholder.svg"}
                  alt="Position 13"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
            </div>
            <div className="w-32 space-y-2">
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-15 flex items-center justify-center">
                <span className="text-white font-bold text-lg">14</span>
                <img
                  src={banners["pos-14"]?.image || "/placeholder.svg"}
                  alt="Position 14"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
              <div className="relative bg-red-500 rounded-lg overflow-hidden h-15 flex items-center justify-center">
                <span className="text-white font-bold text-lg">15</span>
                <img
                  src={banners["pos-15"]?.image || "/placeholder.svg"}
                  alt="Position 15"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Banner Marketing</h1>
          <p className="text-gray-600 mt-1">
            Quản lý slider 5 ảnh và 15 vị trí banner theo bố cục chính xác của website
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" className="hover:bg-gray-100 bg-transparent">
            <RotateCcw className="h-4 w-4 mr-2" />
            Khôi phục
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Save className="h-4 w-4 mr-2" />
            Lưu thay đổi
          </Button>
        </div>
      </div>

      <Tabs defaultValue="manage" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 bg-white shadow-sm">
          <TabsTrigger value="manage" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Quản lý Banner
          </TabsTrigger>
          <TabsTrigger value="preview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Xem trước
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manage" className="space-y-6">
          <div className="space-y-6">
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-purple-50 to-purple-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <Play className="h-5 w-5 text-purple-600" />
                  <span>Slider Chính (5 Hình Ảnh)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-5 gap-4">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <BannerCard key={`slider-${num}`} banner={banners[`slider-${num}`]} isLarge={true} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Section 2: Top Right Positions (1-2) */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-blue-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <Square className="h-5 w-5 text-blue-600" />
                  <span>Vị trí 1-2: Banner Dọc Phải Trên</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <BannerCard banner={banners["pos-1"]} />
                  <BannerCard banner={banners["pos-2"]} />
                </div>
              </CardContent>
            </Card>

            {/* Section 3: Below Slider Positions (3-5) */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-green-50 to-green-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <Grid3X3 className="h-5 w-5 text-green-600" />
                  <span>Vị trí 3-5: Banner Dưới Slider</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-3 gap-4 max-w-lg">
                  <BannerCard banner={banners["pos-3"]} />
                  <BannerCard banner={banners["pos-4"]} />
                  <BannerCard banner={banners["pos-5"]} />
                </div>
              </CardContent>
            </Card>

            {/* Section 4: Middle Horizontal Positions (6-9) */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-orange-50 to-orange-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <Grid3X3 className="h-5 w-5 text-orange-600" />
                  <span>Vị trí 6-9: Banner Ngang Giữa</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-4 gap-3">
                  <BannerCard banner={banners["pos-6"]} />
                  <BannerCard banner={banners["pos-7"]} />
                  <BannerCard banner={banners["pos-8"]} />
                  <BannerCard banner={banners["pos-9"]} />
                </div>
              </CardContent>
            </Card>

            {/* Section 5: Left Square Position (10) */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-red-50 to-red-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <Square className="h-5 w-5 text-red-600" />
                  <span>Vị trí 10: Banner Vuông Trái</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="max-w-xs">
                  <BannerCard banner={banners["pos-10"]} isLarge={true} />
                </div>
              </CardContent>
            </Card>

            {/* Section 6: Wide Banners (11-12) */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-indigo-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <ImageIcon className="h-5 w-5 text-indigo-600" />
                  <span>Vị trí 11-12: Banner Rộng</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4">
                  <BannerCard banner={banners["pos-11"]} isLarge={true} />
                  <BannerCard banner={banners["pos-12"]} isLarge={true} />
                </div>
              </CardContent>
            </Card>

            {/* Section 7: Bottom Row (13-15) */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4 bg-gradient-to-r from-pink-50 to-pink-100">
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <ImageIcon className="h-5 w-5 text-pink-600" />
                  <span>Vị trí 13-15: Banner Cuối</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <BannerCard banner={banners["pos-13"]} isLarge={true} />
                  </div>
                  <div className="space-y-3">
                    <BannerCard banner={banners["pos-14"]} />
                    <BannerCard banner={banners["pos-15"]} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card className="shadow-sm border-0 bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-lg text-gray-800">Xem trước bố cục slider 5 ảnh + 15 vị trí</h3>
                <div className="flex items-center space-x-2">
                  <Button
                    variant={previewMode === "desktop" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreviewMode("desktop")}
                    className={previewMode === "desktop" ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    <Monitor className="h-4 w-4 mr-2" />
                    Desktop
                  </Button>
                  <Button
                    variant={previewMode === "tablet" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreviewMode("tablet")}
                    className={previewMode === "tablet" ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    <Tablet className="h-4 w-4 mr-2" />
                    Tablet
                  </Button>
                  <Button
                    variant={previewMode === "mobile" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreviewMode("mobile")}
                    className={previewMode === "mobile" ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    <Smartphone className="h-4 w-4 mr-2" />
                    Mobile
                  </Button>
                </div>
              </div>
              <PreviewSection />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      {selectedBanner && editForm && (
        <Dialog
          open={!!selectedBanner}
          onOpenChange={() => {
            setSelectedBanner(null)
            setEditForm(null)
          }}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">Chỉnh sửa: {selectedBanner.name}</DialogTitle>
              <DialogDescription>Cập nhật thông tin và hình ảnh banner</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="banner-name" className="text-sm font-medium">
                    Tên banner
                  </Label>
                  <Input
                    id="banner-name"
                    value={editForm.name}
                    onChange={(e) => handleFormChange("name", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="banner-title" className="text-sm font-medium">
                    Tiêu đề
                  </Label>
                  <Input
                    id="banner-title"
                    value={editForm.title}
                    onChange={(e) => handleFormChange("title", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="banner-subtitle" className="text-sm font-medium">
                  Phụ đề
                </Label>
                <Input
                  id="banner-subtitle"
                  value={editForm.subtitle}
                  onChange={(e) => handleFormChange("subtitle", e.target.value)}
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="banner-link" className="text-sm font-medium">
                    Liên kết
                  </Label>
                  <Input
                    id="banner-link"
                    value={editForm.link}
                    onChange={(e) => handleFormChange("link", e.target.value)}
                    className="mt-1"
                  />
                </div>
                {editForm.price && (
                  <div>
                    <Label htmlFor="banner-price" className="text-sm font-medium">
                      Giá
                    </Label>
                    <Input
                      id="banner-price"
                      value={editForm.price}
                      onChange={(e) => handleFormChange("price", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Hình ảnh</Label>
                <div className="flex items-center space-x-4 mt-2">
                  <img
                    src={editForm.image || "/placeholder.svg"}
                    alt={editForm.name}
                    className="w-20 h-16 object-cover rounded-lg border shadow-sm"
                  />
                  <Input type="file" accept="image/*" onChange={handleFormImageUpload} className="flex-1" />
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Switch
                  id="banner-status"
                  checked={editForm.status === "active"}
                  onCheckedChange={(checked) => handleFormChange("status", checked)}
                />
                <Label htmlFor="banner-status" className="text-sm font-medium">
                  Kích hoạt banner
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedBanner(null)
                  setEditForm(null)
                }}
              >
                Hủy
              </Button>
              <Button onClick={handleSaveChanges} className="bg-blue-600 hover:bg-blue-700">
                Lưu thay đổi
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
