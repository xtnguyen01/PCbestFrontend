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
import { Truck, Plus, Search, Eye, Edit, Clock, DollarSign, TrendingUp } from "lucide-react"

export function ShippingManagementContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedProvider, setSelectedProvider] = useState("all")

  const shippingStats = [
    {
      title: "Đơn hàng đang giao",
      value: "156",
      change: "+12",
      icon: Truck,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Tổng phí vận chuyển",
      value: "45,600,000 ₫",
      change: "+8.5%",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Thời gian giao trung bình",
      value: "2.3 ngày",
      change: "-0.2 ngày",
      icon: Clock,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Tỷ lệ giao thành công",
      value: "98.5%",
      change: "+1.2%",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ]

  const shipments = [
    {
      id: "SHIP001",
      orderId: "#3210",
      customer: "Nguyễn Văn A",
      address: "123 Nguyễn Huệ, Q1, TP.HCM",
      provider: "Giao hàng nhanh",
      trackingCode: "GHN123456789",
      status: "Đang giao",
      estimatedDelivery: "2024-01-16",
      fee: "25,000 ₫",
    },
    {
      id: "SHIP002",
      orderId: "#3209",
      customer: "Trần Thị B",
      address: "456 Lê Lợi, Q3, TP.HCM",
      provider: "Viettel Post",
      trackingCode: "VTP987654321",
      status: "Đã giao",
      estimatedDelivery: "2024-01-15",
      fee: "30,000 ₫",
    },
    {
      id: "SHIP003",
      orderId: "#3208",
      customer: "Lê Văn C",
      address: "789 Trần Hưng Đạo, Q5, TP.HCM",
      provider: "J&T Express",
      trackingCode: "JT555666777",
      status: "Đang lấy hàng",
      estimatedDelivery: "2024-01-17",
      fee: "20,000 ₫",
    },
    {
      id: "SHIP004",
      orderId: "#3207",
      customer: "Phạm Thị D",
      address: "321 Võ Văn Tần, Q3, TP.HCM",
      provider: "Shopee Express",
      trackingCode: "SPX111222333",
      status: "Giao thất bại",
      estimatedDelivery: "2024-01-15",
      fee: "22,000 ₫",
    },
  ]

  const shippingProviders = [
    {
      id: "ghn",
      name: "Giao hàng nhanh",
      enabled: true,
      baseFee: "15,000 ₫",
      weightFee: "2,500 ₫/kg",
      zones: ["TP.HCM", "Hà Nội", "Đà Nẵng"],
      deliveryTime: "1-3 ngày",
    },
    {
      id: "viettel",
      name: "Viettel Post",
      enabled: true,
      baseFee: "18,000 ₫",
      weightFee: "3,000 ₫/kg",
      zones: ["Toàn quốc"],
      deliveryTime: "2-5 ngày",
    },
    {
      id: "jnt",
      name: "J&T Express",
      enabled: true,
      baseFee: "12,000 ₫",
      weightFee: "2,000 ₫/kg",
      zones: ["TP.HCM", "Hà Nội", "Bình Dương"],
      deliveryTime: "1-4 ngày",
    },
    {
      id: "shopee",
      name: "Shopee Express",
      enabled: false,
      baseFee: "10,000 ₫",
      weightFee: "1,800 ₫/kg",
      zones: ["TP.HCM", "Hà Nội"],
      deliveryTime: "2-4 ngày",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Đã giao":
        return <Badge className="bg-green-100 text-green-800">Đã giao</Badge>
      case "Đang giao":
        return <Badge className="bg-blue-100 text-blue-800">Đang giao</Badge>
      case "Đang lấy hàng":
        return <Badge className="bg-yellow-100 text-yellow-800">Đang lấy hàng</Badge>
      case "Giao thất bại":
        return <Badge className="bg-red-100 text-red-800">Giao thất bại</Badge>
      case "Đã hủy":
        return <Badge className="bg-gray-100 text-gray-800">Đã hủy</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch =
      shipment.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.trackingCode.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || shipment.status === selectedStatus
    const matchesProvider = selectedProvider === "all" || shipment.provider === selectedProvider
    return matchesSearch && matchesStatus && matchesProvider
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý vận chuyển</h1>
          <p className="text-gray-600">Theo dõi và quản lý các đơn hàng vận chuyển</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tạo đơn vận chuyển
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Tạo đơn vận chuyển mới</DialogTitle>
              <DialogDescription>Tạo đơn vận chuyển cho đơn hàng</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="order-id">Mã đơn hàng</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn đơn hàng" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="#3210">#3210 - Nguyễn Văn A</SelectItem>
                      <SelectItem value="#3211">#3211 - Trần Thị B</SelectItem>
                      <SelectItem value="#3212">#3212 - Lê Văn C</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="shipping-provider">Đơn vị vận chuyển</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn đơn vị" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ghn">Giao hàng nhanh</SelectItem>
                      <SelectItem value="viettel">Viettel Post</SelectItem>
                      <SelectItem value="jnt">J&T Express</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="pickup-address">Địa chỉ lấy hàng</Label>
                  <Textarea id="pickup-address" placeholder="Nhập địa chỉ lấy hàng" />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="delivery-address">Địa chỉ giao hàng</Label>
                  <Textarea id="delivery-address" placeholder="Nhập địa chỉ giao hàng" />
                </div>
                <div>
                  <Label htmlFor="package-weight">Khối lượng (kg)</Label>
                  <Input id="package-weight" type="number" placeholder="1.5" />
                </div>
                <div>
                  <Label htmlFor="package-value">Giá trị hàng hóa</Label>
                  <Input id="package-value" type="number" placeholder="1000000" />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="cod-enabled" />
                  <Label htmlFor="cod-enabled">Thu hộ COD</Label>
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="shipping-note">Ghi chú</Label>
              <Textarea id="shipping-note" placeholder="Ghi chú đặc biệt cho đơn vận chuyển" />
            </div>
            <DialogFooter>
              <Button variant="outline">Hủy</Button>
              <Button>Tạo đơn vận chuyển</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {shippingStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p
                    className={`text-sm ${stat.change.startsWith("+") ? "text-green-600" : stat.change.startsWith("-") && stat.title.includes("Thời gian") ? "text-green-600" : "text-red-600"}`}
                  >
                    {stat.change} từ tháng trước
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="shipments" className="space-y-6">
        <TabsList>
          <TabsTrigger value="shipments">Đơn vận chuyển</TabsTrigger>
          <TabsTrigger value="providers">Đơn vị vận chuyển</TabsTrigger>
          <TabsTrigger value="zones">Vùng giao hàng</TabsTrigger>
          <TabsTrigger value="settings">Cài đặt</TabsTrigger>
        </TabsList>

        <TabsContent value="shipments" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Tìm kiếm theo khách hàng, mã đơn hàng, mã vận đơn..."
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
                    <SelectItem value="Đang lấy hàng">Đang lấy hàng</SelectItem>
                    <SelectItem value="Đang giao">Đang giao</SelectItem>
                    <SelectItem value="Đã giao">Đã giao</SelectItem>
                    <SelectItem value="Giao thất bại">Giao thất bại</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Đơn vị vận chuyển" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả đơn vị</SelectItem>
                    <SelectItem value="Giao hàng nhanh">Giao hàng nhanh</SelectItem>
                    <SelectItem value="Viettel Post">Viettel Post</SelectItem>
                    <SelectItem value="J&T Express">J&T Express</SelectItem>
                    <SelectItem value="Shopee Express">Shopee Express</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Shipments Table */}
          <Card>
            <CardHeader>
              <CardTitle>Danh sách đơn vận chuyển</CardTitle>
              <CardDescription>Theo dõi tất cả các đơn hàng đang được vận chuyển</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã vận đơn</TableHead>
                    <TableHead>Đơn hàng</TableHead>
                    <TableHead>Khách hàng</TableHead>
                    <TableHead>Địa chỉ</TableHead>
                    <TableHead>Đơn vị vận chuyển</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Dự kiến giao</TableHead>
                    <TableHead>Phí</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShipments.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-medium">{shipment.trackingCode}</TableCell>
                      <TableCell>{shipment.orderId}</TableCell>
                      <TableCell>{shipment.customer}</TableCell>
                      <TableCell className="max-w-48 truncate">{shipment.address}</TableCell>
                      <TableCell>{shipment.provider}</TableCell>
                      <TableCell>{getStatusBadge(shipment.status)}</TableCell>
                      <TableCell>{shipment.estimatedDelivery}</TableCell>
                      <TableCell className="font-medium">{shipment.fee}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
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

        <TabsContent value="providers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Đơn vị vận chuyển</CardTitle>
              <CardDescription>Quản lý các đơn vị vận chuyển và cấu hình phí</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shippingProviders.map((provider) => (
                  <div key={provider.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Truck className="h-8 w-8 text-gray-400" />
                      <div>
                        <h3 className="font-medium">{provider.name}</h3>
                        <p className="text-sm text-gray-600">
                          Phí cơ bản: {provider.baseFee} | Phí theo cân nặng: {provider.weightFee}
                        </p>
                        <p className="text-sm text-gray-500">
                          Thời gian giao: {provider.deliveryTime} | Vùng: {provider.zones.join(", ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Switch checked={provider.enabled} />
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zones" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vùng giao hàng</CardTitle>
              <CardDescription>Cấu hình các vùng giao hàng và phí vận chuyển</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Nội thành TP.HCM</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">Phí cơ bản: 15,000 ₫</p>
                        <p className="text-sm text-gray-600">Thời gian: 1-2 ngày</p>
                        <p className="text-sm text-gray-600">Quận: 1, 3, 5, 10, 11</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Ngoại thành TP.HCM</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">Phí cơ bản: 25,000 ₫</p>
                        <p className="text-sm text-gray-600">Thời gian: 2-3 ngày</p>
                        <p className="text-sm text-gray-600">Quận: 2, 4, 6, 7, 8, 9, 12</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Tỉnh thành khác</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">Phí cơ bản: 35,000 ₫</p>
                        <p className="text-sm text-gray-600">Thời gian: 3-7 ngày</p>
                        <p className="text-sm text-gray-600">Toàn quốc</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cài đặt vận chuyển</CardTitle>
              <CardDescription>Cấu hình các thiết lập chung cho hệ thống vận chuyển</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="default-weight">Khối lượng mặc định (kg)</Label>
                  <Input id="default-weight" type="number" defaultValue="0.5" />
                </div>
                <div>
                  <Label htmlFor="free-shipping-threshold">Miễn phí vận chuyển từ</Label>
                  <Input id="free-shipping-threshold" type="number" defaultValue="500000" />
                </div>
                <div>
                  <Label htmlFor="max-cod-amount">Giá trị COD tối đa</Label>
                  <Input id="max-cod-amount" type="number" defaultValue="20000000" />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="auto-create-shipment" defaultChecked />
                  <Label htmlFor="auto-create-shipment">Tự động tạo đơn vận chuyển khi xác nhận đơn hàng</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="sms-notifications" defaultChecked />
                  <Label htmlFor="sms-notifications">Gửi SMS thông báo trạng thái vận chuyển</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="email-notifications" defaultChecked />
                  <Label htmlFor="email-notifications">Gửi email thông báo vận chuyển</Label>
                </div>
              </div>
              <Button>Lưu cài đặt</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
