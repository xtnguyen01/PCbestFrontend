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
import { Progress } from "@/components/ui/progress"
import {
  Megaphone,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Mail,
  MessageSquare,
  Users,
  TrendingUp,
  BarChart3,
  Target,
  Send,
  Settings,
  Play,
  Pause,
} from "lucide-react"

export function MarketingManagementContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedType, setSelectedType] = useState("all")

  const marketingStats = [
    {
      title: "Chiến dịch đang chạy",
      value: "8",
      change: "+2",
      icon: Megaphone,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Tổng khách hàng tiếp cận",
      value: "45,678",
      change: "+15.2%",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Tỷ lệ chuyển đổi",
      value: "3.8%",
      change: "+0.5%",
      icon: Target,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "ROI trung bình",
      value: "285%",
      change: "+12%",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ]

  const campaigns = [
    {
      id: "CAMP001",
      name: "Black Friday 2024",
      type: "Email Marketing",
      status: "Đang chạy",
      startDate: "2024-11-20",
      endDate: "2024-11-30",
      budget: "50,000,000 ₫",
      spent: "32,500,000 ₫",
      reach: 25678,
      clicks: 1234,
      conversions: 89,
      roi: "320%",
      progress: 65,
    },
    {
      id: "CAMP002",
      name: "Khuyến mãi Tết",
      type: "Social Media",
      status: "Sắp diễn ra",
      startDate: "2024-02-01",
      endDate: "2024-02-15",
      budget: "30,000,000 ₫",
      spent: "0 ₫",
      reach: 0,
      clicks: 0,
      conversions: 0,
      roi: "0%",
      progress: 0,
    },
    {
      id: "CAMP003",
      name: "Giới thiệu sản phẩm mới",
      type: "Content Marketing",
      status: "Đang chạy",
      startDate: "2024-01-10",
      endDate: "2024-01-31",
      budget: "20,000,000 ₫",
      spent: "18,500,000 ₫",
      reach: 15432,
      clicks: 876,
      conversions: 45,
      roi: "180%",
      progress: 92,
    },
    {
      id: "CAMP004",
      name: "Retargeting khách hàng cũ",
      type: "Paid Ads",
      status: "Đã kết thúc",
      startDate: "2023-12-01",
      endDate: "2023-12-31",
      budget: "15,000,000 ₫",
      spent: "14,200,000 ₫",
      reach: 8765,
      clicks: 543,
      conversions: 67,
      roi: "245%",
      progress: 100,
    },
  ]

  const emailTemplates = [
    {
      id: "TEMP001",
      name: "Chào mừng khách hàng mới",
      type: "Welcome",
      subject: "Chào mừng bạn đến với PCBEST!",
      openRate: "45.2%",
      clickRate: "12.8%",
      status: "Đang sử dụng",
      lastUsed: "2024-01-15",
      sends: 1234,
    },
    {
      id: "TEMP002",
      name: "Thông báo khuyến mãi",
      type: "Promotion",
      subject: "🔥 Giảm giá lên đến 50% - Chỉ hôm nay!",
      openRate: "38.7%",
      clickRate: "8.9%",
      status: "Đang sử dụng",
      lastUsed: "2024-01-20",
      sends: 5678,
    },
    {
      id: "TEMP003",
      name: "Giỏ hàng bỏ quên",
      type: "Cart Abandonment",
      subject: "Bạn đã quên gì đó trong giỏ hàng",
      openRate: "28.5%",
      clickRate: "15.3%",
      status: "Đang sử dụng",
      lastUsed: "2024-01-18",
      sends: 892,
    },
    {
      id: "TEMP004",
      name: "Đánh giá sản phẩm",
      type: "Review Request",
      subject: "Chia sẻ trải nghiệm của bạn",
      openRate: "22.1%",
      clickRate: "6.7%",
      status: "Tạm dừng",
      lastUsed: "2024-01-10",
      sends: 456,
    },
  ]

  const automationRules = [
    {
      id: "AUTO001",
      name: "Chào mừng khách hàng mới",
      trigger: "Đăng ký tài khoản",
      action: "Gửi email chào mừng",
      status: "Đang hoạt động",
      triggered: 234,
      converted: 45,
    },
    {
      id: "AUTO002",
      name: "Giỏ hàng bỏ quên",
      trigger: "Bỏ giỏ hàng > 24h",
      action: "Gửi email nhắc nhở",
      status: "Đang hoạt động",
      triggered: 156,
      converted: 23,
    },
    {
      id: "AUTO003",
      name: "Khách hàng VIP",
      trigger: "Mua hàng > 10 triệu",
      action: "Thêm vào nhóm VIP",
      status: "Đang hoạt động",
      triggered: 89,
      converted: 89,
    },
    {
      id: "AUTO004",
      name: "Sinh nhật khách hàng",
      trigger: "Ngày sinh nhật",
      action: "Gửi voucher giảm giá",
      status: "Tạm dừng",
      triggered: 67,
      converted: 12,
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
      case "Đang sử dụng":
        return <Badge className="bg-green-100 text-green-800">Đang sử dụng</Badge>
      case "Đang hoạt động":
        return <Badge className="bg-green-100 text-green-800">Đang hoạt động</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Email Marketing":
        return <Mail className="h-4 w-4" />
      case "Social Media":
        return <MessageSquare className="h-4 w-4" />
      case "Content Marketing":
        return <BarChart3 className="h-4 w-4" />
      case "Paid Ads":
        return <Target className="h-4 w-4" />
      default:
        return <Megaphone className="h-4 w-4" />
    }
  }

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || campaign.status === selectedStatus
    const matchesType = selectedType === "all" || campaign.type === selectedType
    return matchesSearch && matchesStatus && matchesType
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Marketing</h1>
          <p className="text-gray-600">Tạo và quản lý các chiến dịch marketing</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tạo chiến dịch
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Tạo chiến dịch marketing mới</DialogTitle>
              <DialogDescription>Tạo chiến dịch marketing để tiếp cận khách hàng</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="campaign-name">Tên chiến dịch</Label>
                  <Input id="campaign-name" placeholder="Nhập tên chiến dịch" />
                </div>
                <div>
                  <Label htmlFor="campaign-type">Loại chiến dịch</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn loại" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email Marketing</SelectItem>
                      <SelectItem value="social">Social Media</SelectItem>
                      <SelectItem value="content">Content Marketing</SelectItem>
                      <SelectItem value="ads">Paid Ads</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="target-audience">Đối tượng mục tiêu</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn đối tượng" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả khách hàng</SelectItem>
                      <SelectItem value="new">Khách hàng mới</SelectItem>
                      <SelectItem value="existing">Khách hàng cũ</SelectItem>
                      <SelectItem value="vip">Khách hàng VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="budget">Ngân sách</Label>
                  <Input id="budget" type="number" placeholder="10000000" />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="start-date">Ngày bắt đầu</Label>
                  <Input id="start-date" type="date" />
                </div>
                <div>
                  <Label htmlFor="end-date">Ngày kết thúc</Label>
                  <Input id="end-date" type="date" />
                </div>
                <div>
                  <Label htmlFor="expected-reach">Dự kiến tiếp cận</Label>
                  <Input id="expected-reach" type="number" placeholder="10000" />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="auto-start" />
                  <Label htmlFor="auto-start">Tự động bắt đầu</Label>
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="campaign-description">Mô tả chiến dịch</Label>
              <Textarea id="campaign-description" placeholder="Mô tả chi tiết về chiến dịch marketing" />
            </div>
            <DialogFooter>
              <Button variant="outline">Hủy</Button>
              <Button>Tạo chiến dịch</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {marketingStats.map((stat, index) => (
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

      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList>
          <TabsTrigger value="campaigns">Chiến dịch</TabsTrigger>
          <TabsTrigger value="email-templates">Email Templates</TabsTrigger>
          <TabsTrigger value="analytics">Phân tích</TabsTrigger>
          <TabsTrigger value="automation">Tự động hóa</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Tìm kiếm chiến dịch..."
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
                    <SelectValue placeholder="Loại chiến dịch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả loại</SelectItem>
                    <SelectItem value="Email Marketing">Email Marketing</SelectItem>
                    <SelectItem value="Social Media">Social Media</SelectItem>
                    <SelectItem value="Content Marketing">Content Marketing</SelectItem>
                    <SelectItem value="Paid Ads">Paid Ads</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Campaigns Table */}
          <Card>
            <CardHeader>
              <CardTitle>Danh sách chiến dịch</CardTitle>
              <CardDescription>Quản lý tất cả các chiến dịch marketing</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên chiến dịch</TableHead>
                    <TableHead>Loại</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ngân sách</TableHead>
                    <TableHead>Tiếp cận</TableHead>
                    <TableHead>Chuyển đổi</TableHead>
                    <TableHead>ROI</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCampaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{campaign.name}</p>
                          <p className="text-sm text-gray-600">
                            {campaign.startDate} - {campaign.endDate}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {getTypeIcon(campaign.type)}
                          <span>{campaign.type}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(campaign.status)}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{campaign.spent}</p>
                          <p className="text-sm text-gray-600">/ {campaign.budget}</p>
                          <Progress value={campaign.progress} className="w-16 h-1 mt-1" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{campaign.reach.toLocaleString()}</p>
                          <p className="text-sm text-gray-600">{campaign.clicks} clicks</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{campaign.conversions}</TableCell>
                      <TableCell className="font-medium text-green-600">{campaign.roi}</TableCell>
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

        <TabsContent value="email-templates" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Email Templates</CardTitle>
                  <CardDescription>Quản lý các mẫu email marketing</CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Tạo template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {emailTemplates.map((template) => (
                  <Card key={template.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <CardDescription>{template.subject}</CardDescription>
                        </div>
                        {getStatusBadge(template.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Loại:</span>
                          <span className="font-medium">{template.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Tỷ lệ mở:</span>
                          <span className="font-medium text-green-600">{template.openRate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Tỷ lệ click:</span>
                          <span className="font-medium text-blue-600">{template.clickRate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Lần gửi cuối:</span>
                          <span className="font-medium">{template.lastUsed}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Tổng gửi:</span>
                          <span className="font-medium">{template.sends.toLocaleString()}</span>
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
                        <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                          <Send className="h-4 w-4 mr-1" />
                          Gửi
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Hiệu suất chiến dịch</CardTitle>
                <CardDescription>Top chiến dịch có hiệu suất tốt nhất</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.slice(0, 4).map((campaign, index) => (
                    <div key={campaign.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium">{campaign.name}</p>
                          <p className="text-sm text-gray-600">{campaign.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{campaign.roi}</p>
                        <p className="text-sm text-gray-600">{campaign.conversions} chuyển đổi</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Phân tích theo kênh</CardTitle>
                <CardDescription>Hiệu suất theo từng kênh marketing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <span>Email Marketing</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">35,678 tiếp cận</p>
                      <p className="text-sm text-green-600">+12.5%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-green-600" />
                      <span>Social Media</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">28,456 tiếp cận</p>
                      <p className="text-sm text-green-600">+8.3%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-purple-600" />
                      <span>Paid Ads</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">15,234 tiếp cận</p>
                      <p className="text-sm text-red-600">-2.1%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4 text-orange-600" />
                      <span>Content Marketing</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">12,890 tiếp cận</p>
                      <p className="text-sm text-green-600">+15.7%</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Tỷ lệ mở email</CardTitle>
                <CardDescription>30 ngày qua</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">32.5%</p>
                  <p className="text-sm text-green-600">+2.3% so với tháng trước</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tỷ lệ click</CardTitle>
                <CardDescription>30 ngày qua</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">8.7%</p>
                  <p className="text-sm text-green-600">+1.2% so với tháng trước</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Chi phí mỗi chuyển đổi</CardTitle>
                <CardDescription>30 ngày qua</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-3xl font-bold text-purple-600">125,000₫</p>
                  <p className="text-sm text-red-600">+5.2% so với tháng trước</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Quy tắc tự động hóa</CardTitle>
                  <CardDescription>Thiết lập các quy tắc marketing tự động</CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Tạo quy tắc
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Tạo quy tắc tự động hóa</DialogTitle>
                      <DialogDescription>Thiết lập quy tắc marketing tự động</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="rule-name">Tên quy tắc</Label>
                        <Input id="rule-name" placeholder="Nhập tên quy tắc" />
                      </div>
                      <div>
                        <Label htmlFor="trigger">Điều kiện kích hoạt</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn điều kiện" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="signup">Đăng ký tài khoản</SelectItem>
                            <SelectItem value="purchase">Mua hàng</SelectItem>
                            <SelectItem value="cart-abandon">Bỏ giỏ hàng</SelectItem>
                            <SelectItem value="birthday">Sinh nhật</SelectItem>
                            <SelectItem value="inactive">Không hoạt động</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="action">Hành động</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn hành động" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="send-email">Gửi email</SelectItem>
                            <SelectItem value="add-tag">Thêm tag</SelectItem>
                            <SelectItem value="send-sms">Gửi SMS</SelectItem>
                            <SelectItem value="create-task">Tạo task</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="delay">Độ trễ (phút)</Label>
                        <Input id="delay" type="number" placeholder="0" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="active" />
                        <Label htmlFor="active">Kích hoạt ngay</Label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline">Hủy</Button>
                      <Button>Tạo quy tắc</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên quy tắc</TableHead>
                    <TableHead>Điều kiện</TableHead>
                    <TableHead>Hành động</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Đã kích hoạt</TableHead>
                    <TableHead>Chuyển đổi</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {automationRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell className="font-medium">{rule.name}</TableCell>
                      <TableCell>{rule.trigger}</TableCell>
                      <TableCell>{rule.action}</TableCell>
                      <TableCell>{getStatusBadge(rule.status)}</TableCell>
                      <TableCell>{rule.triggered}</TableCell>
                      <TableCell className="font-medium text-green-600">{rule.converted}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                          {rule.status === "Đang hoạt động" ? (
                            <Button variant="ghost" size="sm">
                              <Pause className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm">
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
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
      </Tabs>
    </div>
  )
}
