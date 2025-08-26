"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import {
  Tag,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Percent,
  Gift,
  CalendarIcon,
  Users,
  TrendingUp,
  Copy,
} from "lucide-react"

export function PromotionsManagementContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [startDate, setStartDate] = useState<Date>()
  const [endDate, setEndDate] = useState<Date>()

  const promotionStats = [
    {
      title: "Khuyến mãi đang chạy",
      value: "12",
      change: "+3",
      icon: Tag,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Tổng tiết kiệm",
      value: "450,000,000 ₫",
      change: "+25%",
      icon: Gift,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Lượt sử dụng",
      value: "2,847",
      change: "+18%",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Tỷ lệ chuyển đổi",
      value: "12.5%",
      change: "+2.1%",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ]

  const promotions = [
    {
      id: "PROMO001",
      name: "Giảm giá Black Friday",
      code: "BLACKFRIDAY2024",
      type: "Phần trăm",
      value: "30%",
      minOrder: "1,000,000 ₫",
      maxDiscount: "500,000 ₫",
      used: 245,
      limit: 1000,
      startDate: "2024-11-25",
      endDate: "2024-11-30",
      status: "Đang chạy",
    },
    {
      id: "PROMO002",
      name: "Miễn phí vận chuyển",
      code: "FREESHIP",
      type: "Vận chuyển",
      value: "100%",
      minOrder: "500,000 ₫",
      maxDiscount: "50,000 ₫",
      used: 1250,
      limit: 5000,
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      status: "Đang chạy",
    },
    {
      id: "PROMO003",
      name: "Khách hàng mới",
      code: "WELCOME10",
      type: "Phần trăm",
      value: "10%",
      minOrder: "0 ₫",
      maxDiscount: "100,000 ₫",
      used: 89,
      limit: 500,
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      status: "Đang chạy",
    },
    {
      id: "PROMO004",
      name: "Giảm giá Tết",
      code: "TET2024",
      type: "Số tiền",
      value: "200,000 ₫",
      minOrder: "2,000,000 ₫",
      maxDiscount: "200,000 ₫",
      used: 156,
      limit: 300,
      startDate: "2024-02-08",
      endDate: "2024-02-18",
      status: "Đã kết thúc",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Đang chạy":
        return <Badge className="bg-green-100 text-green-800">Đang chạy</Badge>
      case "Sắp diễn ra":
        return <Badge className="bg-blue-100 text-blue-800">Sắp diễn ra</Badge>
      case "Đã kết thúc":
        return <Badge className="bg-gray-100 text-gray-800">Đã kết thúc</Badge>
      case "Tạm dừng":
        return <Badge className="bg-yellow-100 text-yellow-800">Tạm dừng</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Phần trăm":
        return <Percent className="h-4 w-4" />
      case "Số tiền":
        return <Gift className="h-4 w-4" />
      case "Vận chuyển":
        return <Tag className="h-4 w-4" />
      default:
        return <Tag className="h-4 w-4" />
    }
  }

  const filteredPromotions = promotions.filter((promotion) => {
    const matchesSearch =
      promotion.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promotion.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || promotion.status === selectedStatus
    const matchesType = selectedType === "all" || promotion.type === selectedType
    return matchesSearch && matchesStatus && matchesType
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý khuyến mãi</h1>
          <p className="text-gray-600">Tạo và quản lý các chương trình khuyến mãi</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tạo khuyến mãi
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Tạo khuyến mãi mới</DialogTitle>
              <DialogDescription>Tạo chương trình khuyến mãi mới cho khách hàng</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="promo-name">Tên khuyến mãi</Label>
                  <Input id="promo-name" placeholder="Nhập tên khuyến mãi" />
                </div>
                <div>
                  <Label htmlFor="promo-code">Mã khuyến mãi</Label>
                  <div className="flex space-x-2">
                    <Input id="promo-code" placeholder="PROMO2024" />
                    <Button variant="outline" size="sm">
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="promo-type">Loại khuyến mãi</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn loại" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Giảm theo phần trăm</SelectItem>
                      <SelectItem value="fixed">Giảm số tiền cố định</SelectItem>
                      <SelectItem value="shipping">Miễn phí vận chuyển</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="promo-value">Giá trị giảm</Label>
                  <Input id="promo-value" placeholder="30" />
                </div>
                <div>
                  <Label htmlFor="min-order">Đơn hàng tối thiểu</Label>
                  <Input id="min-order" type="number" placeholder="500000" />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="max-discount">Giảm tối đa</Label>
                  <Input id="max-discount" type="number" placeholder="100000" />
                </div>
                <div>
                  <Label htmlFor="usage-limit">Giới hạn sử dụng</Label>
                  <Input id="usage-limit" type="number" placeholder="1000" />
                </div>
                <div>
                  <Label>Ngày bắt đầu</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "dd/MM/yyyy", { locale: vi }) : "Chọn ngày"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>Ngày kết thúc</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "dd/MM/yyyy", { locale: vi }) : "Chọn ngày"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="promo-active" />
                  <Label htmlFor="promo-active">Kích hoạt ngay</Label>
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="promo-description">Mô tả</Label>
              <Textarea id="promo-description" placeholder="Mô tả chi tiết về khuyến mãi" />
            </div>
            <DialogFooter>
              <Button variant="outline">Hủy</Button>
              <Button>Tạo khuyến mãi</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {promotionStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-green-600">{stat.change} từ tháng trước</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active">Khuyến mãi đang chạy</TabsTrigger>
          <TabsTrigger value="all">Tất cả khuyến mãi</TabsTrigger>
          <TabsTrigger value="analytics">Thống kê</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Tìm kiếm theo tên hoặc mã khuyến mãi..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="Đang chạy">Đang chạy</SelectItem>
                    <SelectItem value="Sắp diễn ra">Sắp diễn ra</SelectItem>
                    <SelectItem value="Đã kết thúc">Đã kết thúc</SelectItem>
                    <SelectItem value="Tạm dừng">Tạm dừng</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Loại khuyến mãi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả loại</SelectItem>
                    <SelectItem value="Phần trăm">Giảm phần trăm</SelectItem>
                    <SelectItem value="Số tiền">Giảm số tiền</SelectItem>
                    <SelectItem value="Vận chuyển">Miễn phí vận chuyển</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Promotions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPromotions
              .filter((p) => p.status === "Đang chạy")
              .map((promotion) => (
                <Card key={promotion.id} className="relative">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(promotion.type)}
                        <CardTitle className="text-lg">{promotion.name}</CardTitle>
                      </div>
                      {getStatusBadge(promotion.status)}
                    </div>
                    <CardDescription>Mã: {promotion.code}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Giá trị:</span>
                        <span className="font-medium">{promotion.value}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Đơn tối thiểu:</span>
                        <span className="font-medium">{promotion.minOrder}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Đã sử dụng:</span>
                        <span className="font-medium">
                          {promotion.used}/{promotion.limit}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(promotion.used / promotion.limit) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{promotion.startDate}</span>
                        <span>{promotion.endDate}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Eye className="h-4 w-4 mr-1" />
                        Xem
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Edit className="h-4 w-4 mr-1" />
                        Sửa
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="all" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Tìm kiếm theo tên hoặc mã khuyến mãi..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="Đang chạy">Đang chạy</SelectItem>
                    <SelectItem value="Sắp diễn ra">Sắp diễn ra</SelectItem>
                    <SelectItem value="Đã kết thúc">Đã kết thúc</SelectItem>
                    <SelectItem value="Tạm dừng">Tạm dừng</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Loại khuyến mãi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả loại</SelectItem>
                    <SelectItem value="Phần trăm">Giảm phần trăm</SelectItem>
                    <SelectItem value="Số tiền">Giảm số tiền</SelectItem>
                    <SelectItem value="Vận chuyển">Miễn phí vận chuyển</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* All Promotions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Tất cả khuyến mãi</CardTitle>
              <CardDescription>Danh sách đầy đủ các chương trình khuyến mãi</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên khuyến mãi</TableHead>
                    <TableHead>Mã</TableHead>
                    <TableHead>Loại</TableHead>
                    <TableHead>Giá trị</TableHead>
                    <TableHead>Sử dụng</TableHead>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPromotions.map((promotion) => (
                    <TableRow key={promotion.id}>
                      <TableCell className="font-medium">{promotion.name}</TableCell>
                      <TableCell>
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm">{promotion.code}</code>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {getTypeIcon(promotion.type)}
                          <span>{promotion.type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{promotion.value}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span>
                            {promotion.used}/{promotion.limit}
                          </span>
                          <div className="w-16 bg-gray-200 rounded-full h-1">
                            <div
                              className="bg-blue-600 h-1 rounded-full"
                              style={{ width: `${(promotion.used / promotion.limit) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{promotion.startDate}</div>
                          <div className="text-gray-500">{promotion.endDate}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(promotion.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top khuyến mãi được sử dụng</CardTitle>
                <CardDescription>Các chương trình khuyến mãi phổ biến nhất</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {promotions.slice(0, 5).map((promotion, index) => (
                    <div key={promotion.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium">{promotion.name}</p>
                          <p className="text-sm text-gray-600">{promotion.code}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{promotion.used} lượt</p>
                        <p className="text-sm text-gray-600">
                          {((promotion.used / promotion.limit) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Hiệu suất theo loại</CardTitle>
                <CardDescription>Thống kê theo từng loại khuyến mãi</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Percent className="h-5 w-5 text-blue-600" />
                      <span className="font-medium">Giảm phần trăm</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">2 chương trình</p>
                      <p className="text-sm text-gray-600">334 lượt sử dụng</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Gift className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Giảm số tiền</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">1 chương trình</p>
                      <p className="text-sm text-gray-600">156 lượt sử dụng</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Tag className="h-5 w-5 text-purple-600" />
                      <span className="font-medium">Miễn phí vận chuyển</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">1 chương trình</p>
                      <p className="text-sm text-gray-600">1,250 lượt sử dụng</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
