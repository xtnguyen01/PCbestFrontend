"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, DollarSign, ShoppingCart, Users, Package, Clock, MapPin, Target, CreditCard, Percent, UserCheck, ArrowUpRight, ArrowDownRight, Calendar, Star } from 'lucide-react'
import { useState, useEffect } from "react"

export function DashboardContent() {
  // Consistent color theme - Professional blue palette
  const colorTheme = {
    primary: "#1e40af", // blue-700
    secondary: "#3b82f6", // blue-500
    accent: "#60a5fa", // blue-400
    light: "#dbeafe", // blue-100
    success: "#10b981", // emerald-500
    warning: "#f59e0b", // amber-500
    danger: "#ef4444", // red-500
    neutral: "#6b7280", // gray-500
    background: "#f8fafc", // slate-50
  }

  // Real-time clock state - fix hydration issue
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [mounted, setMounted] = useState(false)

  // Update time every second and handle hydration
  useEffect(() => {
    setMounted(true)
    setCurrentTime(new Date())
    
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Dashboard Sản phẩm data
  const productStats = [
    {
      title: "Tổng sản phẩm",
      value: "118",
      change: "+12",
      trend: "up",
      icon: Package,
      color: colorTheme.primary,
      bgColor: colorTheme.light,
    },
    {
      title: "Chi phí",
      value: "20.77M",
      change: "-2.3%",
      trend: "down",
      icon: DollarSign,
      color: colorTheme.danger,
      bgColor: "#fee2e2",
    },
    {
      title: "Tỷ lệ SP bán chạy",
      value: "4.24%",
      change: "+0.8%",
      trend: "up",
      icon: Percent,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
    {
      title: "Lợi nhuận TB/SP",
      value: "7.87K",
      change: "+1.2K",
      trend: "up",
      icon: TrendingUp,
      color: colorTheme.secondary,
      bgColor: colorTheme.light,
    },
  ]

  const topSellingProducts = [
    { name: "RTX 4090", sales: 156, percentage: 85, profit: "2.1M VND", color: colorTheme.primary },
    { name: "Intel i9-13900K", sales: 142, percentage: 78, profit: "1.8M VND", color: colorTheme.secondary },
    { name: "ASUS ROG Laptop", sales: 98, percentage: 54, profit: "3.2M VND", color: colorTheme.accent },
    { name: "Gaming Monitor 4K", sales: 87, percentage: 48, profit: "1.2M VND", color: "#93c5fd" },
    { name: "Mechanical Keyboard", sales: 76, percentage: 42, profit: "0.8M VND", color: "#c7d2fe" },
  ]

  const productCategories = [
    { category: "VGA", quantity: 25, revenue: "5.2M", cost: "3.8M", profit: "1.4M", margin: "26.9%" },
    { category: "CPU", quantity: 18, revenue: "3.6M", cost: "2.7M", profit: "0.9M", margin: "25.0%" },
    { category: "Laptop", quantity: 12, revenue: "8.4M", cost: "6.2M", profit: "2.2M", margin: "26.2%" },
    { category: "Monitor", quantity: 30, revenue: "2.8M", cost: "2.1M", profit: "0.7M", margin: "25.0%" },
    { category: "Phụ kiện", quantity: 33, revenue: "1.5M", cost: "1.0M", profit: "0.5M", margin: "33.3%" },
  ]

  const inventoryData = [
    { category: "VGA", inStock: 45, lowStock: 8, outOfStock: 2, total: 55 },
    { category: "CPU", inStock: 32, lowStock: 5, outOfStock: 1, total: 38 },
    { category: "RAM", inStock: 78, lowStock: 12, outOfStock: 3, total: 93 },
    { category: "Motherboard", inStock: 28, lowStock: 6, outOfStock: 1, total: 35 },
    { category: "SSD", inStock: 65, lowStock: 9, outOfStock: 2, total: 76 },
  ]

  const monthlyProductRevenue = [
    { month: "T1", revenue: 2.1, target: 2.0 },
    { month: "T2", revenue: 2.3, target: 2.2 },
    { month: "T3", revenue: 2.8, target: 2.5 },
    { month: "T4", revenue: 2.5, target: 2.7 },
    { month: "T5", revenue: 3.1, target: 2.9 },
    { month: "T6", revenue: 2.9, target: 3.0 },
    { month: "T7", revenue: 3.4, target: 3.2 },
    { month: "T8", revenue: 3.2, target: 3.4 },
    { month: "T9", revenue: 3.6, target: 3.5 },
    { month: "T10", revenue: 3.8, target: 3.7 },
    { month: "T11", revenue: 4.1, target: 4.0 },
    { month: "T12", revenue: 4.3, target: 4.2 },
  ]

  // Dashboard Tổng quan data
  const overviewStats = [
    {
      title: "Tổng khách hàng",
      value: "20,652",
      change: "+1,234",
      trend: "up",
      icon: Users,
      color: colorTheme.primary,
      bgColor: colorTheme.light,
    },
    {
      title: "Tổng đơn hàng",
      value: "62,561",
      change: "+5,432",
      trend: "up",
      icon: ShoppingCart,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
    {
      title: "Doanh thu",
      value: "7.88M",
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
      color: colorTheme.secondary,
      bgColor: colorTheme.light,
    },
    {
      title: "Lợi nhuận",
      value: "928.45K",
      change: "+8.2%",
      trend: "up",
      icon: TrendingUp,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
    {
      title: "Thời gian giao hàng TB",
      value: "3.48",
      change: "-0.12",
      trend: "down",
      icon: Clock,
      color: colorTheme.warning,
      bgColor: "#fef3c7",
      unit: "ngày",
    },
    {
      title: "Tỷ lệ hoàn thành",
      value: "98.5%",
      change: "+0.3%",
      trend: "up",
      icon: UserCheck,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
  ]

  const revenueByRegion = [
    { region: "TP.HCM", amount: 3.2, percentage: 41, color: colorTheme.primary },
    { region: "Hà Nội", amount: 2.1, percentage: 27, color: colorTheme.secondary },
    { region: "Đà Nẵng", amount: 1.0, percentage: 13, color: colorTheme.accent },
    { region: "Cần Thơ", amount: 0.8, percentage: 10, color: "#93c5fd" },
    { region: "Khác", amount: 0.78, percentage: 9, color: "#c7d2fe" },
  ]

  // Thay thế doanh thu theo kênh bằng đánh giá khách hàng
  const customerRatings = [
    { rating: "5 sao", count: 1250, percentage: 62.5, color: colorTheme.success },
    { rating: "4 sao", count: 500, percentage: 25, color: colorTheme.primary },
    { rating: "3 sao", count: 150, percentage: 7.5, color: colorTheme.warning },
    { rating: "2 sao", count: 80, percentage: 4, color: "#f97316" },
    { rating: "1 sao", count: 20, percentage: 1, color: colorTheme.danger },
  ]

  // Thay thế hiệu suất giao hàng bằng thống kê đơn hàng theo thời gian
  const ordersByTimeSlot = [
    { timeSlot: "6h-9h", orders: 850, percentage: 8.5 },
    { timeSlot: "9h-12h", orders: 2100, percentage: 21 },
    { timeSlot: "12h-15h", orders: 1800, percentage: 18 },
    { timeSlot: "15h-18h", orders: 2500, percentage: 25 },
    { timeSlot: "18h-21h", orders: 2200, percentage: 22 },
    { timeSlot: "21h-24h", orders: 550, percentage: 5.5 },
  ]

  const topCategories = [
    { category: "VGA", revenue: 3.2, percentage: 85, color: colorTheme.primary },
    { category: "CPU", revenue: 2.8, percentage: 74, color: colorTheme.secondary },
    { category: "Laptop", revenue: 2.1, percentage: 56, color: colorTheme.accent },
    { category: "Monitor", revenue: 1.5, percentage: 40, color: "#93c5fd" },
    { category: "Phụ kiện", revenue: 0.9, percentage: 24, color: "#c7d2fe" },
  ]

  const customerReturnRate = [
    { month: "T1", rate: 65, target: 70 },
    { month: "T2", rate: 68, target: 72 },
    { month: "T3", rate: 72, target: 74 },
    { month: "T4", rate: 70, target: 75 },
    { month: "T5", rate: 75, target: 77 },
    { month: "T6", rate: 78, target: 79 },
    { month: "T7", rate: 82, target: 81 },
    { month: "T8", rate: 80, target: 83 },
    { month: "T9", rate: 85, target: 85 },
    { month: "T10", rate: 87, target: 87 },
    { month: "T11", rate: 89, target: 89 },
    { month: "T12", rate: 92, target: 91 },
  ]

  // Dashboard Giao dịch data
  const transactionStats = [
    {
      title: "Tổng doanh thu",
      value: "5.26M",
      change: "+8.5%",
      trend: "up",
      icon: DollarSign,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
    {
      title: "Tổng lợi nhuận",
      value: "943.91K",
      change: "+12.3%",
      trend: "up",
      icon: TrendingUp,
      color: colorTheme.primary,
      bgColor: colorTheme.light,
    },
    {
      title: "Tổng đơn hàng",
      value: "41,602",
      change: "+2,156",
      trend: "up",
      icon: ShoppingCart,
      color: colorTheme.secondary,
      bgColor: colorTheme.light,
    },
    {
      title: "Giá trị TB/đơn",
      value: "126.44K",
      change: "+5.2%",
      trend: "up",
      icon: DollarSign,
      color: colorTheme.warning,
      bgColor: "#fef3c7",
    },
    {
      title: "Tỷ lệ thành công",
      value: "97.8%",
      change: "+0.5%",
      trend: "up",
      icon: UserCheck,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
  ]

  const paymentMethods = [
    { method: "COD", transactions: 18720, percentage: 45, color: colorTheme.primary },
    { method: "Chuyển khoản", transactions: 14561, percentage: 35, color: colorTheme.secondary },
    { method: "Ví điện tử", transactions: 8321, percentage: 20, color: colorTheme.accent },
  ]

  const monthlyTransactionTrend = [
    { month: "T1", revenue: 3.8, profit: 0.68, target: 4.0 },
    { month: "T2", revenue: 4.1, profit: 0.74, target: 4.2 },
    { month: "T3", revenue: 4.5, profit: 0.81, target: 4.5 },
    { month: "T4", revenue: 4.2, profit: 0.76, target: 4.7 },
    { month: "T5", revenue: 4.8, profit: 0.86, target: 4.9 },
    { month: "T6", revenue: 4.6, profit: 0.83, target: 5.0 },
    { month: "T7", revenue: 5.2, profit: 0.94, target: 5.2 },
    { month: "T8", revenue: 5.0, profit: 0.9, target: 5.4 },
    { month: "T9", revenue: 5.5, profit: 0.99, target: 5.5 },
    { month: "T10", revenue: 5.8, profit: 1.04, target: 5.7 },
    { month: "T11", revenue: 6.1, profit: 1.1, target: 6.0 },
    { month: "T12", revenue: 6.4, profit: 1.15, target: 6.2 },
  ]

  // Dashboard Khách hàng data
  const customerStats = [
    {
      title: "Tổng khách hàng",
      value: "21,000",
      change: "+1,500",
      trend: "up",
      icon: Users,
      color: colorTheme.primary,
      bgColor: colorTheme.light,
    },
    {
      title: "Phân khúc Gamers",
      value: "60%",
      change: "+2%",
      trend: "up",
      icon: Target,
      color: colorTheme.success,
      bgColor: "#d1fae5",
    },
    {
      title: "Tần suất mua TB",
      value: "2.98",
      change: "+0.15",
      trend: "up",
      icon: ShoppingCart,
      color: colorTheme.secondary,
      bgColor: colorTheme.light,
      unit: "lần/KH",
    },
  ]

  const customerSegments = [
    { segment: "Gamers", orders: 8400, percentage: 60, customers: 12600, color: colorTheme.primary },
    { segment: "Doanh nghiệp", orders: 2800, percentage: 20, customers: 4200, color: colorTheme.secondary },
    { segment: "Cá nhân", orders: 1680, percentage: 12, customers: 2520, color: colorTheme.accent },
    { segment: "Khác", orders: 1120, percentage: 8, customers: 1680, color: "#93c5fd" },
  ]

  const ageDistribution = [
    { age: "18-24", count: 6300, percentage: 30, color: colorTheme.primary },
    { age: "25-34", count: 8400, percentage: 40, color: colorTheme.secondary },
    { age: "35-44", count: 4200, percentage: 20, color: colorTheme.accent },
    { age: "45+", count: 2100, percentage: 10, color: "#93c5fd" },
  ]

  const genderDistribution = [
    { gender: "Nam", count: 14700, percentage: 70, color: colorTheme.primary },
    { gender: "Nữ", count: 6300, percentage: 30, color: colorTheme.secondary },
  ]

  const topCustomers = [
    { name: "Công ty ABC Tech", orders: 45, value: "125.5M", segment: "Doanh nghiệp" },
    { name: "Nguyễn Văn A", orders: 32, value: "89.2M", segment: "Gamers" },
    { name: "Trần Thị B", orders: 28, value: "76.8M", segment: "Cá nhân" },
    { name: "Lê Văn C", orders: 25, value: "68.4M", segment: "Gamers" },
    { name: "Phạm Thị D", orders: 22, value: "59.7M", segment: "Doanh nghiệp" },
  ]

  // Helper function to render stat cards with consistent styling
  const renderStatCard = (stat: any, index: number) => (
    <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <div className="p-2 rounded-lg" style={{ backgroundColor: stat.bgColor, color: stat.color }}>
                <stat.icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-gray-900">
                {stat.value}
                {stat.unit && <span className="text-sm font-normal text-gray-500 ml-1">{stat.unit}</span>}
              </p>
              <div className="flex items-center space-x-1">
                {stat.trend === "up" ? (
                  <ArrowUpRight className="h-4 w-4 text-green-600" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-red-600" />
                )}
                <span className={`text-sm font-medium ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500">vs tháng trước</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  // Helper function to render progress bars with consistent styling
  const renderProgressBar = (item: any, index: number, maxValue = 100) => (
    <div key={index} className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="font-medium text-gray-900">{item.name || item.category || item.segment}</span>
        <div className="text-right">
          <span className="text-sm font-bold text-gray-900">
            {typeof item.revenue === "number" ? `${item.revenue}M VND` : item.revenue || item.value}
          </span>
          <div className="text-xs text-gray-500">{item.percentage}%</div>
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all duration-300"
          style={{
            width: `${item.percentage}%`,
            backgroundColor: item.color || colorTheme.primary,
          }}
        ></div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: colorTheme.background }}>
      <div className="p-6 space-y-6">
        {/* Professional Header */}
        <div className="bg-white rounded-lg shadow-sm border-0 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard PC Best Ecom</h1>
              <p className="text-gray-600 mt-1">
                Tổng quan hoạt động kinh doanh - Cập nhật: {mounted && currentTime ? currentTime.toLocaleDateString("vi-VN") : "--"}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Thời gian thực</p>
                <p className="text-lg font-semibold" style={{ color: colorTheme.primary }}>
                  {mounted && currentTime ? currentTime.toLocaleTimeString("vi-VN") : "--:--:--"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm border-0 p-1">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white font-medium"
            >
              Tổng quan
            </TabsTrigger>
            <TabsTrigger
              value="transactions"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white font-medium"
            >
              Giao dịch
            </TabsTrigger>
            <TabsTrigger
              value="customers"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white font-medium"
            >
              Khách hàng
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white font-medium"
            >
              Sản phẩm
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tổng quan */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {overviewStats.map((stat, index) => renderStatCard(stat, index))}
            </div>

            {/* Thay thế phần cũ bằng 2 card mới */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Đánh giá khách hàng */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Đánh giá từ khách hàng</CardTitle>
                  <p className="text-sm text-gray-500">Phân bố đánh giá sản phẩm và dịch vụ</p>
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-yellow-500 fill-current" />
                    <span className="font-semibold text-lg">4.6/5</span>
                    <span className="text-sm text-gray-500">(2,000 đánh giá)</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {customerRatings.map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="font-medium">{item.rating}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold">{item.count}</span>
                            <div className="text-sm text-gray-500">{item.percentage}%</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Đơn hàng theo khung giờ */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Đơn hàng theo khung giờ</CardTitle>
                  <p className="text-sm text-gray-500">Phân bố đơn hàng trong ngày</p>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5" style={{ color: colorTheme.primary }} />
                    <span className="font-semibold">Khung giờ cao điểm: 15h-18h</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {ordersByTimeSlot.map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4" style={{ color: colorTheme.primary }} />
                            <span className="font-medium">{item.timeSlot}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold">{item.orders.toLocaleString()}</span>
                            <div className="text-sm text-gray-500">{item.percentage}%</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.percentage * 4}%`, backgroundColor: colorTheme.primary }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Doanh thu theo khu vực */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Doanh thu theo khu vực</CardTitle>
                  <p className="text-sm text-gray-500">Phân bố doanh thu theo địa lý (VND)</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {revenueByRegion.map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-3">
                            <MapPin className="h-4 w-4" style={{ color: item.color }} />
                            <span className="font-medium">{item.region}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold">{item.amount}M VND</span>
                            <div className="text-sm text-gray-500">{item.percentage}%</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Top danh mục */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Top 5 danh mục doanh thu</CardTitle>
                  <p className="text-sm text-gray-500">Sản phẩm bán chạy nhất (VND)</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">{topCategories.map((item, index) => renderProgressBar(item, index))}</div>
                </CardContent>
              </Card>
            </div>

            {/* Tỷ lệ khách hàng quay lại */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Tỷ lệ khách hàng quay lại</CardTitle>
                <p className="text-sm text-gray-500">So sánh thực tế vs mục tiêu (%)</p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorTheme.primary }}></div>
                    <span>Thực tế</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full border-2" style={{ borderColor: colorTheme.secondary }}></div>
                    <span>Mục tiêu</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-80 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-end justify-between px-4 pb-8">
                    {customerReturnRate.map((item, index) => (
                      <div key={index} className="flex flex-col items-center space-y-2 flex-1 min-w-0">
                        <div className="relative w-full max-w-8 flex flex-col items-center">
                          {/* Actual bar */}
                          <div
                            className="w-5 rounded-t transition-all duration-300"
                            style={{
                              height: `${(item.rate / 100) * 200}px`,
                              backgroundColor: colorTheme.primary,
                            }}
                          ></div>
                          {/* Target line */}
                          <div
                            className="absolute w-7 border-2 border-dashed"
                            style={{
                              bottom: `${(item.target / 100) * 200 + 32}px`,
                              borderColor: colorTheme.secondary,
                            }}
                          ></div>
                          <div className="text-xs font-medium text-center mt-1" style={{ color: colorTheme.primary }}>
                            {item.rate}%
                          </div>
                        </div>
                        <span className="text-xs text-gray-600 font-medium">{item.month}</span>
                      </div>
                    ))}
                  </div>
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 pr-2">
                    <span>100%</span>
                    <span>75%</span>
                    <span>50%</span>
                    <span>25%</span>
                    <span>0%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dashboard Giao dịch */}
          <TabsContent value="transactions" className="space-y-6 mt-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {transactionStats.map((stat, index) => renderStatCard(stat, index))}
            </div>

            {/* Phương thức thanh toán */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Phân bố phương thức thanh toán</CardTitle>
                <p className="text-sm text-gray-500">Số lượng giao dịch theo từng phương thức</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {paymentMethods.map((item, index) => (
                    <div key={index} className="text-center p-6 bg-gray-50 rounded-lg border">
                      <div
                        className="p-3 rounded-full mx-auto mb-4 w-fit"
                        style={{ backgroundColor: `${item.color}20` }}
                      >
                        <CreditCard className="h-8 w-8" style={{ color: item.color }} />
                      </div>
                      <p className="font-semibold text-gray-900 mb-1">{item.method}</p>
                      <p className="text-2xl font-bold mb-1" style={{ color: item.color }}>
                        {item.transactions.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">{item.percentage}% tổng giao dịch</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Xu hướng doanh thu và lợi nhuận */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Xu hướng doanh thu và lợi nhuận</CardTitle>
                <p className="text-sm text-gray-500">So sánh doanh thu, lợi nhuận và mục tiêu theo tháng (M VND)</p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorTheme.primary }}></div>
                    <span>Doanh thu</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorTheme.success }}></div>
                    <span>Lợi nhuận</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full border-2" style={{ borderColor: colorTheme.warning }}></div>
                    <span>Mục tiêu</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-80 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-end justify-between px-4 pb-8">
                    {monthlyTransactionTrend.map((item, index) => (
                      <div key={index} className="flex flex-col items-center space-y-2 flex-1 min-w-0">
                        <div className="relative w-full max-w-12 flex flex-col items-center space-y-1">
                          {/* Revenue bar */}
                          <div
                            className="w-5 rounded-t transition-all duration-300"
                            style={{
                              height: `${(item.revenue / 7) * 160}px`,
                              backgroundColor: colorTheme.primary,
                            }}
                          ></div>
                          {/* Profit bar */}
                          <div
                            className="w-4 rounded-t transition-all duration-300 -mt-1"
                            style={{
                              height: `${(item.profit / 1.2) * 100}px`,
                              backgroundColor: colorTheme.success,
                            }}
                          ></div>
                          {/* Target line */}
                          <div
                            className="absolute w-7 border-2 border-dashed"
                            style={{
                              bottom: `${(item.target / 7) * 160 + 32}px`,
                              borderColor: colorTheme.warning,
                            }}
                          ></div>
                          <div className="text-xs font-medium text-center space-y-1">
                            <div style={{ color: colorTheme.primary }}>{item.revenue}M</div>
                            <div style={{ color: colorTheme.success }}>{item.profit}M</div>
                          </div>
                        </div>
                        <span className="text-xs text-gray-600 font-medium">{item.month}</span>
                      </div>
                    ))}
                  </div>
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 pr-2">
                    <span>7M</span>
                    <span>5M</span>
                    <span>3M</span>
                    <span>1M</span>
                    <span>0</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dashboard Khách hàng */}
          <TabsContent value="customers" className="space-y-6 mt-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {customerStats.map((stat, index) => renderStatCard(stat, index))}
            </div>

            {/* Demographics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Phân bố theo độ tuổi</CardTitle>
                  <p className="text-sm text-gray-500">Cơ cấu khách hàng theo nhóm tuổi</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {ageDistribution.map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{item.age}</span>
                          <div className="text-right">
                            <span className="font-bold">{item.count.toLocaleString()}</span>
                            <div className="text-sm text-gray-500">{item.percentage}%</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.percentage * 2.5}%`, backgroundColor: item.color }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Phân bố theo giới tính</CardTitle>
                  <p className="text-sm text-gray-500">Tỷ lệ nam/nữ trong tổng khách hàng</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {genderDistribution.map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{item.gender}</span>
                          <div className="text-right">
                            <span className="font-bold">{item.count.toLocaleString()}</span>
                            <div className="text-sm text-gray-500">{item.percentage}%</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="h-3 rounded-full transition-all duration-300"
                            style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Customer Segments */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Phân khúc khách hàng</CardTitle>
                <p className="text-sm text-gray-500">Số lượng khách hàng theo từng phân khúc</p>
              </CardHeader>
              <CardContent>
                <div className="h-80 relative">
                  {/* Chart container with proper spacing */}
                  <div className="absolute inset-0 flex items-end justify-center px-8 pb-16">
                    <div className="w-full max-w-4xl flex items-end justify-between space-x-4">
                      {customerSegments.map((item, index) => (
                        <div key={index} className="flex flex-col items-center space-y-3 flex-1">
                          <div className="relative flex flex-col items-center w-full">
                            {/* Bar */}
                            <div
                              className="w-16 rounded-t transition-all duration-300 flex items-end justify-center text-white text-sm font-bold pb-3"
                              style={{
                                height: `${Math.max((item.percentage / 60) * 200, 40)}px`,
                                backgroundColor: item.color,
                                minHeight: "40px",
                              }}
                            >
                              {item.customers.toLocaleString()}
                            </div>
                            {/* Percentage */}
                            <div className="text-sm font-bold text-center mt-2" style={{ color: item.color }}>
                              {item.percentage}%
                            </div>
                          </div>
                          {/* Label */}
                          <span className="text-sm text-gray-700 font-medium text-center leading-tight">
                            {item.segment}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 py-4">
                    <span>15,000</span>
                    <span>10,000</span>
                    <span>5,000</span>
                    <span>0</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Customers */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Top 5 khách hàng giá trị cao</CardTitle>
                <p className="text-sm text-gray-500">Khách hàng có tổng giá trị đơn hàng cao nhất</p>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200">
                        <TableHead className="font-semibold text-gray-900">Xếp hạng</TableHead>
                        <TableHead className="font-semibold text-gray-900">Khách hàng</TableHead>
                        <TableHead className="font-semibold text-gray-900">Phân khúc</TableHead>
                        <TableHead className="font-semibold text-gray-900">Số đơn hàng</TableHead>
                        <TableHead className="font-semibold text-gray-900">Tổng giá trị</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {topCustomers.map((customer, index) => (
                        <TableRow key={index} className="border-gray-100">
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div
                                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                style={{ backgroundColor: colorTheme.primary }}
                              >
                                {index + 1}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{customer.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50">
                              {customer.segment}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{customer.orders}</TableCell>
                          <TableCell className="font-bold" style={{ color: colorTheme.success }}>
                            {customer.value} VND
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dashboard Sản phẩm */}
          <TabsContent value="products" className="space-y-6 mt-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {productStats.map((stat, index) => renderStatCard(stat, index))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top sản phẩm bán chạy */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Top 5 sản phẩm bán chạy</CardTitle>
                  <p className="text-sm text-gray-500">Sản phẩm có số lượng bán cao nhất</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topSellingProducts.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                            style={{ backgroundColor: item.color }}
                          >
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-500">{item.sales} đã bán</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold" style={{ color: colorTheme.success }}>
                            {item.profit}
                          </p>
                          <p className="text-sm text-gray-500">{item.percentage}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Xu hướng doanh thu sản phẩm */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Xu hướng doanh thu sản phẩm</CardTitle>
                  <p className="text-sm text-gray-500">So sánh thực tế vs mục tiêu theo tháng (M VND)</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorTheme.primary }}></div>
                      <span>Thực tế</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full border-2" style={{ borderColor: colorTheme.warning }}></div>
                      <span>Mục tiêu</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-64 relative overflow-hidden">
                    <div className="absolute inset-0 flex items-end justify-between px-4 pb-8">
                      {monthlyProductRevenue.map((item, index) => (
                        <div key={index} className="flex flex-col items-center space-y-2 flex-1 min-w-0">
                          <div className="relative w-full max-w-6 flex flex-col items-center">
                            <div
                              className="w-4 rounded-t transition-all duration-300"
                              style={{
                                height: `${(item.revenue / 5) * 140}px`,
                                background: `linear-gradient(to top, ${colorTheme.primary}, ${colorTheme.accent})`,
                              }}
                            ></div>
                            {/* Target line */}
                            <div
                              className="absolute w-6 border-2 border-dashed"
                              style={{
                                bottom: `${(item.target / 5) * 140 + 24}px`,
                                borderColor: colorTheme.warning,
                              }}
                            ></div>
                            <div className="text-xs font-medium text-center mt-1" style={{ color: colorTheme.primary }}>
                              {item.revenue}M
                            </div>
                          </div>
                          <span className="text-xs text-gray-600 font-medium">{item.month}</span>
                        </div>
                      ))}
                    </div>
                    {/* Y-axis labels */}
                    <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 pr-2">
                      <span>5M</span>
                      <span>4M</span>
                      <span>3M</span>
                      <span>2M</span>
                      <span>1M</span>
                      <span>0</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chi tiết danh mục sản phẩm */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Chi tiết danh mục sản phẩm</CardTitle>
                  <p className="text-sm text-gray-500">Phân tích tài chính theo từng danh mục</p>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200">
                          <TableHead className="font-semibold text-gray-900">Danh mục</TableHead>
                          <TableHead className="font-semibold text-gray-900">SL</TableHead>
                          <TableHead className="font-semibold text-gray-900">Doanh thu</TableHead>
                          <TableHead className="font-semibold text-gray-900">Lợi nhuận</TableHead>
                          <TableHead className="font-semibold text-gray-900">Margin</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {productCategories.map((item, index) => (
                          <TableRow key={index} className="border-gray-100">
                            <TableCell className="font-medium">{item.category}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>{item.revenue} VND</TableCell>
                            <TableCell className="font-medium" style={{ color: colorTheme.success }}>
                              {item.profit} VND
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-green-200 text-green-700 bg-green-50">
                                {item.margin}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Tình trạng tồn kho */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-gray-900">Tình trạng tồn kho</CardTitle>
                  <p className="text-sm text-gray-500">Quản lý hàng tồn kho theo danh mục</p>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200">
                          <TableHead className="font-semibold text-gray-900">Danh mục</TableHead>
                          <TableHead className="font-semibold text-gray-900">Còn hàng</TableHead>
                          <TableHead className="font-semibold text-gray-900">Sắp hết</TableHead>
                          <TableHead className="font-semibold text-gray-900">Hết hàng</TableHead>
                          <TableHead className="font-semibold text-gray-900">Tổng</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {inventoryData.map((item, index) => (
                          <TableRow key={index} className="border-gray-100">
                            <TableCell className="font-medium">{item.category}</TableCell>
                            <TableCell>
                              <Badge className="bg-green-100 text-green-800 border-green-200">{item.inStock}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">{item.lowStock}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="destructive">{item.outOfStock}</Badge>
                            </TableCell>
                            <TableCell className="font-semibold">{item.total}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
