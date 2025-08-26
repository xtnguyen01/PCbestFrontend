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
import { CreditCard, Plus, Search, Eye, Edit, DollarSign, TrendingUp, AlertCircle, Clock } from "lucide-react"

export function PaymentsManagementContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedMethod, setSelectedMethod] = useState("all")

  const paymentStats = [
    {
      title: "Tổng thanh toán",
      value: "2,450,000,000 ₫",
      change: "+12.5%",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Thanh toán hôm nay",
      value: "45,600,000 ₫",
      change: "+8.2%",
      icon: TrendingUp,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Chờ xử lý",
      value: "12",
      change: "-2.1%",
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Thất bại",
      value: "3",
      change: "-50%",
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ]

  const payments = [
    {
      id: "PAY001",
      orderId: "#3210",
      customer: "Nguyễn Văn A",
      amount: "45,000,000 ₫",
      method: "Thẻ tín dụng",
      status: "Thành công",
      date: "2024-01-15 14:30",
      transactionId: "TXN123456789",
    },
    {
      id: "PAY002",
      orderId: "#3209",
      customer: "Trần Thị B",
      amount: "15,000,000 ₫",
      method: "Chuyển khoản",
      status: "Chờ xử lý",
      date: "2024-01-15 13:45",
      transactionId: "TXN123456790",
    },
    {
      id: "PAY003",
      orderId: "#3208",
      customer: "Lê Văn C",
      amount: "35,000,000 ₫",
      method: "Ví điện tử",
      status: "Thành công",
      date: "2024-01-15 12:20",
      transactionId: "TXN123456791",
    },
    {
      id: "PAY004",
      orderId: "#3207",
      customer: "Phạm Thị D",
      amount: "8,000,000 ₫",
      method: "COD",
      status: "Thất bại",
      date: "2024-01-15 11:15",
      transactionId: "TXN123456792",
    },
  ]

  const paymentMethods = [
    {
      id: "credit_card",
      name: "Thẻ tín dụng",
      enabled: true,
      fee: "2.9%",
      description: "Visa, Mastercard, JCB",
    },
    {
      id: "bank_transfer",
      name: "Chuyển khoản ngân hàng",
      enabled: true,
      fee: "0%",
      description: "Vietcombank, Techcombank, BIDV",
    },
    {
      id: "e_wallet",
      name: "Ví điện tử",
      enabled: true,
      fee: "1.5%",
      description: "MoMo, ZaloPay, ViettelPay",
    },
    {
      id: "cod",
      name: "Thanh toán khi nhận hàng",
      enabled: false,
      fee: "0%",
      description: "COD - Cash on Delivery",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Thành công":
        return <Badge className="bg-green-100 text-green-800">Thành công</Badge>
      case "Chờ xử lý":
        return <Badge className="bg-yellow-100 text-yellow-800">Chờ xử lý</Badge>
      case "Thất bại":
        return <Badge className="bg-red-100 text-red-800">Thất bại</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || payment.status === selectedStatus
    const matchesMethod = selectedMethod === "all" || payment.method === selectedMethod
    return matchesSearch && matchesStatus && matchesMethod
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý thanh toán</h1>
          <p className="text-gray-600">Quản lý các giao dịch thanh toán và phương thức thanh toán</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Thêm phương thức
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Thêm phương thức thanh toán</DialogTitle>
              <DialogDescription>Thêm phương thức thanh toán mới cho hệ thống</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="method-name">Tên phương thức</Label>
                <Input id="method-name" placeholder="Nhập tên phương thức" />
              </div>
              <div>
                <Label htmlFor="method-fee">Phí giao dịch (%)</Label>
                <Input id="method-fee" type="number" placeholder="0" />
              </div>
              <div>
                <Label htmlFor="method-description">Mô tả</Label>
                <Textarea id="method-description" placeholder="Mô tả phương thức thanh toán" />
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="method-enabled" />
                <Label htmlFor="method-enabled">Kích hoạt</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline">Hủy</Button>
              <Button>Thêm phương thức</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {paymentStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className={`text-sm ${stat.change.startsWith("+") ? "text-green-600" : "text-red-600"}`}>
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

      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="transactions">Giao dịch</TabsTrigger>
          <TabsTrigger value="methods">Phương thức thanh toán</TabsTrigger>
          <TabsTrigger value="settings">Cài đặt</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Tìm kiếm theo khách hàng, mã đơn hàng, mã giao dịch..."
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
                    <SelectItem value="Thành công">Thành công</SelectItem>
                    <SelectItem value="Chờ xử lý">Chờ xử lý</SelectItem>
                    <SelectItem value="Thất bại">Thất bại</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedMethod} onValueChange={setSelectedMethod}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Phương thức" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả phương thức</SelectItem>
                    <SelectItem value="Thẻ tín dụng">Thẻ tín dụng</SelectItem>
                    <SelectItem value="Chuyển khoản">Chuyển khoản</SelectItem>
                    <SelectItem value="Ví điện tử">Ví điện tử</SelectItem>
                    <SelectItem value="COD">COD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Payments Table */}
          <Card>
            <CardHeader>
              <CardTitle>Danh sách giao dịch</CardTitle>
              <CardDescription>Quản lý tất cả các giao dịch thanh toán</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã giao dịch</TableHead>
                    <TableHead>Đơn hàng</TableHead>
                    <TableHead>Khách hàng</TableHead>
                    <TableHead>Số tiền</TableHead>
                    <TableHead>Phương thức</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{payment.transactionId}</TableCell>
                      <TableCell>{payment.orderId}</TableCell>
                      <TableCell>{payment.customer}</TableCell>
                      <TableCell className="font-medium">{payment.amount}</TableCell>
                      <TableCell>{payment.method}</TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell>{payment.date}</TableCell>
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

        <TabsContent value="methods" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Phương thức thanh toán</CardTitle>
              <CardDescription>Cấu hình các phương thức thanh toán có sẵn</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <CreditCard className="h-8 w-8 text-gray-400" />
                      <div>
                        <h3 className="font-medium">{method.name}</h3>
                        <p className="text-sm text-gray-600">{method.description}</p>
                        <p className="text-sm text-gray-500">Phí: {method.fee}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Switch checked={method.enabled} />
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

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cài đặt thanh toán</CardTitle>
              <CardDescription>Cấu hình các thiết lập chung cho hệ thống thanh toán</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currency">Đơn vị tiền tệ</Label>
                  <Select defaultValue="vnd">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vnd">VND - Việt Nam Đồng</SelectItem>
                      <SelectItem value="usd">USD - US Dollar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="min-amount">Số tiền tối thiểu</Label>
                  <Input id="min-amount" type="number" defaultValue="10000" />
                </div>
                <div>
                  <Label htmlFor="max-amount">Số tiền tối đa</Label>
                  <Input id="max-amount" type="number" defaultValue="100000000" />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="auto-refund" defaultChecked />
                  <Label htmlFor="auto-refund">Tự động hoàn tiền khi hủy đơn</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="email-notifications" defaultChecked />
                  <Label htmlFor="email-notifications">Gửi email thông báo thanh toán</Label>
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
