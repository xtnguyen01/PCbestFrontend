"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  ShoppingCart,
  Search,
  Filter,
  Eye,
  Edit,
  Truck,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Home,
  ChevronRight,
  Download,
  FileText,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  TrendingUp,
  Users,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

const API = process.env.NEXT_PUBLIC_API_BASE_URL!

interface OrderItem {
  id: string
  productName: string
  quantity: number
  price: number
  total: number
}

interface Order {
  id: string // ví dụ "ORD-123"
  customerName: string
  customerPhone: string
  customerEmail: string
  customerAddress: string
  items: OrderItem[]
  totalAmount: number
  status: "pending" | "confirmed" | "processing" | "shipping" | "delivered" | "cancelled" | "returned"
  paymentStatus: "pending" | "paid" | "failed" | "refunded"
  paymentMethod: string
  shippingMethod: string
  createdAt: string
  updatedAt: string
  notes?: string
  trackingNumber?: string
}

type OrdersPagedResponse = { items: any[]; total: number }

const orderStatuses = [
  { value: "pending", label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  { value: "confirmed", label: "Đã xác nhận", color: "bg-blue-100 text-blue-800", icon: CheckCircle },
  { value: "processing", label: "Đang xử lý", color: "bg-purple-100 text-purple-800", icon: Package },
  { value: "shipping", label: "Đang giao", color: "bg-orange-100 text-orange-800", icon: Truck },
  { value: "delivered", label: "Đã giao", color: "bg-green-100 text-green-800", icon: CheckCircle },
  { value: "cancelled", label: "Đã hủy", color: "bg-red-100 text-red-800", icon: XCircle },
  { value: "returned", label: "Trả hàng", color: "bg-gray-100 text-gray-800", icon: AlertTriangle },
]

const paymentStatuses = [
  { value: "pending", label: "Chờ thanh toán", color: "bg-yellow-100 text-yellow-800" },
  { value: "paid", label: "Đã thanh toán", color: "bg-green-100 text-green-800" },
  { value: "failed", label: "Thanh toán thất bại", color: "bg-red-100 text-red-800" },
  { value: "refunded", label: "Đã hoàn tiền", color: "bg-blue-100 text-blue-800" },
]

export function OrderManagementContent() {
  // Data state
  const [orders, setOrders] = useState<Order[]>([])
  const [total, setTotal] = useState(0)

  // UI state
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isStatusUpdateOpen, setIsStatusUpdateOpen] = useState(false)

  // Filter state (đẩy xuống server)
  const [filters, setFilters] = useState({
    status: "all",
    paymentStatus: "all",
    dateFrom: "",
    dateTo: "",
    minAmount: "",
    maxAmount: "",
  })

  // Analytics từ API
  const [analytics, setAnalytics] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    averageOrderValue: 0,
  })

  const totalPages = Math.max(1, Math.ceil(total / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price)

  const getStatusBadge = (status: Order["status"]) => {
    const statusConfig = orderStatuses.find((s) => s.value === status)
    if (!statusConfig) return null
    const Icon = statusConfig.icon
    return (
      <Badge className={`${statusConfig.color} whitespace-nowrap px-3 py-1 flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {statusConfig.label}
      </Badge>
    )
  }

  const getPaymentStatusBadge = (status: Order["paymentStatus"]) => {
    const statusConfig = paymentStatuses.find((s) => s.value === status)
    if (!statusConfig) return null
    return <Badge className={`${statusConfig.color} whitespace-nowrap px-3 py-1`}>{statusConfig.label}</Badge>
  }

  const mapOrderFromApi = (o: any): Order => ({
    id: o.id,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    customerEmail: o.customerEmail,
    customerAddress: o.customerAddress,
    items: (o.items || []).map((it: any) => ({
      id: it.id,
      productName: it.productName,
      quantity: it.quantity,
      price: Number(it.price),
      total: Number(it.total),
    })),
    totalAmount: Number(o.totalAmount),
    status: o.status,
    paymentStatus: o.paymentStatus,
    paymentMethod: o.paymentMethod,
    shippingMethod: o.shippingMethod,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    notes: o.notes,
    trackingNumber: o.trackingNumber,
  })

  // Build query params for server-side filtering/pagination
  const listQuery = useMemo(() => {
    const params = new URLSearchParams()
    if (searchTerm) params.set("search", searchTerm)
    if (filters.status && filters.status !== "all") params.set("status", filters.status)
    if (filters.paymentStatus && filters.paymentStatus !== "all") params.set("paymentStatus", filters.paymentStatus)
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom)
    if (filters.dateTo) params.set("dateTo", filters.dateTo)
    if (filters.minAmount) params.set("minAmount", filters.minAmount)
    if (filters.maxAmount) params.set("maxAmount", filters.maxAmount)
    params.set("page", currentPage.toString())
    params.set("pageSize", itemsPerPage.toString())
    return params.toString()
  }, [searchTerm, filters, currentPage, itemsPerPage])

  // Fetch list
  useEffect(() => {
    const controller = new AbortController()
    const fetchList = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API}/api/Orders?${listQuery}`, { signal: controller.signal, cache: "no-store" })
        if (!res.ok) throw new Error("Không tải được danh sách đơn hàng")
        const data: OrdersPagedResponse = await res.json()
        const mapped = (data.items || []).map(mapOrderFromApi)
        setOrders(mapped)
        setTotal(data.total ?? mapped.length)
      } catch (e: any) {
        if (e.name !== "AbortError") {
          console.error(e)
          toast({ title: "Lỗi", description: e.message || "Không tải được danh sách", variant: "destructive" })
        }
      } finally {
        setLoading(false)
      }
    }
    fetchList()
    return () => controller.abort()
  }, [listQuery])

  // Fetch analytics
useEffect(() => {
  const controller = new AbortController()
  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API}/api/Orders/analytics?${listQuery}`, { signal: controller.signal, cache: "no-store" })
      if (res.ok) setAnalytics(await res.json())
    } catch {}
  }
  fetchAnalytics()
  return () => controller.abort()
}, [listQuery])


  // Detail: fetch fresh when opening
  const handleViewOrder = async (order: Order) => {
    try {
      const res = await fetch(`${API}/api/Orders/${order.id}`, { cache: "no-store" })
      if (!res.ok) throw new Error("Không tải được chi tiết đơn hàng")
      const o = await res.json()
      const mapped = mapOrderFromApi(o)
      setSelectedOrder(mapped)
      setIsDetailModalOpen(true)
    } catch (error: any) {
      toast({ title: "Lỗi", description: error?.message || "Không tải được chi tiết", variant: "destructive" })
    }
  }

  const handleUpdateStatus = (order: Order) => {
    setSelectedOrder(order)
    setIsStatusUpdateOpen(true)
  }

  // PUT /api/Orders/{id}/status
  const handleStatusUpdate = async (newStatus: Order["status"]) => {
    if (!selectedOrder) return
    try {
      const res = await fetch(`${API}/api/Orders/${selectedOrder.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, notes: "" }),
      })
      if (!res.ok) throw new Error("Cập nhật trạng thái thất bại")

      // update local list & selected
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id ? { ...o, status: newStatus, updatedAt: new Date().toISOString().slice(0, 10) } : o,
        ),
      )
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus, updatedAt: new Date().toISOString().slice(0, 10) } : prev))
      toast({ title: "Cập nhật thành công", description: `Đơn hàng ${selectedOrder.id} đã được cập nhật trạng thái` })
      setIsStatusUpdateOpen(false)
      setSelectedOrder(null)
    } catch (error: any) {
      toast({ title: "Lỗi", description: error?.message || "Có lỗi xảy ra khi cập nhật trạng thái", variant: "destructive" })
    }
  }

  const handlePageSizeChange = (newPageSize: string) => {
    const newSize = Number.parseInt(newPageSize)
    setItemsPerPage(newSize)
    setCurrentPage(1)
  }

  const renderPaginationNumbers = () => {
    const items = []
    const maxVisiblePages = 5
    const tp = totalPages

    if (tp <= maxVisiblePages) {
      for (let i = 1; i <= tp; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
              {i}
            </PaginationLink>
          </PaginationItem>,
        )
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) {
          items.push(
            <PaginationItem key={i}>
              <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
                {i}
              </PaginationLink>
            </PaginationItem>,
          )
        }
        if (tp > 5) {
          items.push(<PaginationEllipsis key="ellipsis-end" />)
          items.push(
            <PaginationItem key={tp}>
              <PaginationLink onClick={() => setCurrentPage(tp)} className="cursor-pointer">
                {tp}
              </PaginationLink>
            </PaginationItem>,
          )
        }
      } else if (currentPage >= tp - 2) {
        items.push(
          <PaginationItem key={1}>
            <PaginationLink onClick={() => setCurrentPage(1)} className="cursor-pointer">
              1
            </PaginationLink>
          </PaginationItem>,
        )
        items.push(<PaginationEllipsis key="ellipsis-start" />)
        for (let i = tp - 4; i <= tp; i++) {
          items.push(
            <PaginationItem key={i}>
              <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
                {i}
              </PaginationLink>
            </PaginationItem>,
          )
        }
      } else {
        items.push(
          <PaginationItem key={1}>
            <PaginationLink onClick={() => setCurrentPage(1)} className="cursor-pointer">
              1
            </PaginationLink>
          </PaginationItem>,
        )
        items.push(<PaginationEllipsis key="ellipsis-start" />)
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          items.push(
            <PaginationItem key={i}>
              <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
                {i}
              </PaginationLink>
            </PaginationItem>,
          )
        }
        items.push(<PaginationEllipsis key="ellipsis-end" />)
        items.push(
          <PaginationItem key={tp}>
            <PaginationLink onClick={() => setCurrentPage(tp)} className="cursor-pointer">
              {tp}
            </PaginationLink>
          </PaginationItem>,
        )
      }
    }

    return items
  }

  // Export helpers
  const downloadBlob = async (url: string, filename: string) => {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error("Không thể xuất file")
      const blob = await res.blob()
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(link.href)
    } catch (e: any) {
      toast({ title: "Lỗi", description: e.message || "Xuất file thất bại", variant: "destructive" })
    }
  }

  const handleExportExcel = () => {
    const url = `${API}/api/Orders/export/excel?${listQuery}&full=true` // hoặc full=false nếu muốn chỉ trang hiện tại
    downloadBlob(url, `orders_${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  const handleExportReport = () => {
    const url = `${API}/api/Orders/export/report?${listQuery}`
    downloadBlob(url, `orders_report_${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Quản lý Đơn hàng</h1>
            <p className="text-sm text-gray-500">Theo dõi và quản lý tất cả đơn hàng</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 bg-gray-50">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Home className="w-4 h-4" />
            <span>Dashboard</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Đơn hàng</span>
          </div>

          {/* Analytics Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.totalOrders}</div>
                <p className="text-xs text-muted-foreground">Tất cả đơn hàng</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tổng doanh thu</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPrice(analytics.totalRevenue)}</div>
                <p className="text-xs text-muted-foreground">Doanh thu tổng</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Chờ xử lý</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{analytics.pendingOrders}</div>
                <p className="text-xs text-muted-foreground">Cần xử lý</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Hoàn thành</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{analytics.completedOrders}</div>
                <p className="text-xs text-muted-foreground">Đã giao hàng</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Giá trị TB</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPrice(analytics.averageOrderValue)}</div>
                <p className="text-xs text-muted-foreground">Trung bình/đơn</p>
              </CardContent>
            </Card>
          </div>

          {/* Header with Icon */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Danh sách Đơn hàng</h2>
              <p className="text-gray-600">Quản lý và theo dõi trạng thái đơn hàng</p>
            </div>
          </div>

          {/* Toolbar */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="🔍 Tìm kiếm đơn hàng, khách hàng..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="pl-9"
                    />
                  </div>
                  <Button variant="outline" onClick={() => setIsFilterOpen(true)}>
                    <Filter className="w-4 h-4 mr-2" />
                    Lọc
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={handleExportExcel}>
                    <Download className="w-4 h-4 mr-2" />
                    Xuất Excel
                  </Button>
                  <Button variant="outline" onClick={handleExportReport}>
                    <FileText className="w-4 h-4 mr-2" />
                    Báo cáo
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Orders Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold min-w-[120px]">Mã đơn hàng</TableHead>
                      <TableHead className="font-semibold min-w-[200px]">Khách hàng</TableHead>
                      <TableHead className="font-semibold min-w-[150px]">Sản phẩm</TableHead>
                      <TableHead className="font-semibold min-w-[120px] text-right">Tổng tiền</TableHead>
                      <TableHead className="font-semibold min-w-[120px] text-center">Trạng thái</TableHead>
                      <TableHead className="font-semibold min-w-[120px] text-center">Thanh toán</TableHead>
                      <TableHead className="font-semibold min-w-[100px]">Ngày tạo</TableHead>
                      <TableHead className="font-semibold min-w-[120px] text-center">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">{order.customerName}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {order.customerPhone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">{order.items[0]?.productName}</div>
                            {order.items.length > 1 && (
                              <div className="text-gray-500">+{order.items.length - 1} sản phẩm khác</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">{formatPrice(order.totalAmount)}</TableCell>
                        <TableCell className="text-center">{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-center">{getPaymentStatusBadge(order.paymentStatus)}</TableCell>
                        <TableCell className="text-gray-600">{order.createdAt}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewOrder(order)}
                              className="text-blue-600 hover:bg-blue-50 bg-transparent h-8 w-8 p-0"
                              title="Xem chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatus(order)}
                              className="text-green-600 hover:bg-green-50 bg-transparent h-8 w-8 p-0"
                              title="Cập nhật trạng thái"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {orders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                          {loading ? "Đang tải dữ liệu..." : "Không có đơn hàng"}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Enhanced Pagination with page size selector and pagination info */}
              <div className="p-4 border-t bg-gray-50">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Pagination Info */}
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div>
                      Hiển thị{" "}
                      <span className="font-medium">{total ? startIndex + 1 : 0}</span> đến{" "}
                      <span className="font-medium">{Math.min(startIndex + orders.length, total)}</span> trong tổng số{" "}
                      <span className="font-medium">{total}</span> đơn hàng
                    </div>

                    {/* Page Size Selector */}
                    <div className="flex items-center gap-2">
                      <Label htmlFor="pageSize" className="text-sm">
                        Hiển thị:
                      </Label>
                      <Select value={itemsPerPage.toString()} onValueChange={handlePageSizeChange}>
                        <SelectTrigger className="w-20 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5</SelectItem>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Enhanced Pagination Controls */}
                  <Pagination>
                    <PaginationContent>
                      {/* First Page Button */}
                      <PaginationItem>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                          className="h-8 w-8 p-0"
                          title="Trang đầu"
                        >
                          <ChevronsLeft className="w-4 h-4" />
                        </Button>
                      </PaginationItem>

                      {/* Previous Button */}
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>

                      {/* Page Numbers with Ellipsis */}
                      {renderPaginationNumbers()}

                      {/* Next Button */}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>

                      {/* Last Page Button */}
                      <PaginationItem>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          disabled={currentPage === totalPages}
                          className="h-8 w-8 p-0"
                          title="Trang cuối"
                        >
                          <ChevronsRight className="w-4 h-4" />
                        </Button>
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Order Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
              Chi tiết Đơn hàng {selectedOrder?.id}
            </DialogTitle>
            <DialogDescription>Thông tin chi tiết về đơn hàng và khách hàng</DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Status Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Trạng thái đơn hàng</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    {getStatusBadge(selectedOrder.status)}
                    <div className="text-sm text-gray-500">Cập nhật lần cuối: {selectedOrder.updatedAt}</div>
                  </div>
                  <Progress
                    value={
                      selectedOrder.status === "pending"
                        ? 10
                        : selectedOrder.status === "confirmed"
                          ? 25
                          : selectedOrder.status === "processing"
                            ? 50
                            : selectedOrder.status === "shipping"
                              ? 75
                              : selectedOrder.status === "delivered"
                                ? 100
                                : 0
                    }
                    className="h-2"
                  />
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Customer Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Thông tin Khách hàng
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="font-medium">{selectedOrder.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span>{selectedOrder.customerPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span>{selectedOrder.customerEmail}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                      <span>{selectedOrder.customerAddress}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Order Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Thông tin Đơn hàng
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phương thức thanh toán:</span>
                      <span className="font-medium">{selectedOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phương thức vận chuyển:</span>
                      <span className="font-medium">{selectedOrder.shippingMethod}</span>
                    </div>
                    {selectedOrder.trackingNumber && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Mã vận đơn:</span>
                        <span className="font-medium text-blue-600">{selectedOrder.trackingNumber}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ngày tạo:</span>
                      <span className="font-medium">{selectedOrder.createdAt}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order Items */}
              <Card>
                <CardHeader>
                  <CardTitle>Sản phẩm đã đặt</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Sản phẩm</TableHead>
                        <TableHead className="text-center">Số lượng</TableHead>
                        <TableHead className="text-right">Đơn giá</TableHead>
                        <TableHead className="text-right">Thành tiền</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.productName}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatPrice(item.price)}</TableCell>
                          <TableCell className="text-right font-medium">{formatPrice(item.total)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Separator className="my-4" />
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Tổng cộng:</span>
                    <span className="text-xl font-bold text-blue-600">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Notes */}
              {selectedOrder.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle>Ghi chú</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{selectedOrder.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            <Button onClick={() => selectedOrder && handleUpdateStatus(selectedOrder)}>Cập nhật trạng thái</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Update Modal */}
      <Dialog open={isStatusUpdateOpen} onOpenChange={setIsStatusUpdateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cập nhật trạng thái đơn hàng</DialogTitle>
            <DialogDescription>Chọn trạng thái mới cho đơn hàng {selectedOrder?.id}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {orderStatuses.map((status) => {
                const Icon = status.icon
                return (
                  <Button
                    key={status.value}
                    variant={selectedOrder?.status === status.value ? "default" : "outline"}
                    onClick={() => handleStatusUpdate(status.value as Order["status"])}
                    className="justify-start h-12"
                  >
                    <Icon className="w-4 h-4 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">{status.label}</div>
                    </div>
                  </Button>
                )
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStatusUpdateOpen(false)}>
              Hủy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Filter Panel */}
      <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <SheetContent className="w-80">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Bộ lọc Đơn hàng
            </SheetTitle>
            <SheetDescription>Lọc đơn hàng theo các tiêu chí</SheetDescription>
          </SheetHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label>Trạng thái đơn hàng</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => {
                  setFilters((prev) => ({ ...prev, status: value }))
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  {orderStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Trạng thái thanh toán</Label>
              <Select
                value={filters.paymentStatus}
                onValueChange={(value) => {
                  setFilters((prev) => ({ ...prev, paymentStatus: value }))
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {paymentStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Khoảng thời gian</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))
                    setCurrentPage(1)
                  }}
                />
                <Input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, dateTo: e.target.value }))
                    setCurrentPage(1)
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Khoảng giá trị</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Từ"
                  value={filters.minAmount}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, minAmount: e.target.value }))
                    setCurrentPage(1)
                  }}
                />
                <Input
                  placeholder="Đến"
                  value={filters.maxAmount}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, maxAmount: e.target.value }))
                    setCurrentPage(1)
                  }}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({
                    status: "all",
                    paymentStatus: "all",
                    dateFrom: "",
                    dateTo: "",
                    minAmount: "",
                    maxAmount: "",
                  })
                  setCurrentPage(1)
                }}
                className="flex-1 bg-transparent"
              >
                Đặt lại
              </Button>
              <Button onClick={() => setIsFilterOpen(false)} className="flex-1 bg-blue-600 hover:bg-blue-700">
                Áp dụng
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
