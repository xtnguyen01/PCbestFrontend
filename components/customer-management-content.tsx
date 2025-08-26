"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  Search,
  Filter,
  Eye,
  Edit,
  Star,
  Crown,
  TrendingUp,
  ShoppingBag,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Home,
  ChevronRight,
  Download,
  Plus,
  UserPlus,
  Award,
  BarChart3,
  DollarSign,
  Save,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

// ===================== Types (khớp với API) =====================
interface CustomerOrder {
  id: string
  orderDate: string
  totalAmount: number
  status: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  dateJoined: string
  lastOrderDate?: string
  totalOrders: number
  totalSpent: number
  averageOrderValue: number
  customerType: "new" | "regular" | "vip" | "premium"
  status: "active" | "inactive" | "blocked"
  notes?: string
  orders: CustomerOrder[]
  favoriteCategories: string[]
  loyaltyPoints: number
  birthDate?: string
  gender?: "male" | "female" | "other"
}

interface PagedResult<T> {
  items: T[]
  total: number
}

interface AnalyticsDto {
  totalCustomers: number
  newCustomers: number
  regularCustomers: number
  vipCustomers: number
  premiumCustomers: number
  activeCustomers: number
  totalRevenue: number
  averageCustomerValue: number
  averageOrders: number
}

interface InsightsDto {
  topSpenders: Customer[]
  frequentBuyers: Customer[]
  recentCustomers: Customer[]
  loyaltyLeaders: Customer[]
}

// ===================== Mock fallback (giữ nguyên UI khi API lỗi) =====================
const mockCustomers: Customer[] = [
  // (giữ toàn bộ mock như file cũ của bạn — rút gọn ở đây vì quá dài)
  // ——— BẠN GIỮ LẠI ĐẦY ĐỦ DỮ LIỆU MOCK Ở FILE CŨ ———
]

// ===================== Config API base =====================
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL
const API = `${API_BASE}/api/customers`

// ===================== UI helpers =====================
const customerTypes = [
  { value: "new", label: "Khách mới", color: "bg-blue-100 text-blue-800", icon: UserPlus },
  { value: "regular", label: "Khách thường", color: "bg-green-100 text-green-800", icon: Users },
  { value: "vip", label: "VIP", color: "bg-purple-100 text-purple-800", icon: Star },
  { value: "premium", label: "Premium", color: "bg-yellow-100 text-yellow-800", icon: Crown },
]

const customerStatuses = [
  { value: "active", label: "Hoạt động", color: "bg-green-100 text-green-800" },
  { value: "inactive", label: "Không hoạt động", color: "bg-gray-100 text-gray-800" },
  { value: "blocked", label: "Bị chặn", color: "bg-red-100 text-red-800" },
]

// ===================== Component =====================
export function CustomerManagementContent() {
  // ----- server paging -----
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers)
  const [totalRows, setTotalRows] = useState<number>(mockCustomers.length)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)

  // ----- filters / tabs / search -----
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState<"all" | "new" | "regular" | "vip" | "premium">("all")
  const [filters, setFilters] = useState({
    customerType: "all",
    status: "all",
    dateFrom: "",
    dateTo: "",
    minSpent: "",
    maxSpent: "",
    location: "",
  })

  // ----- selections & modals -----
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null)

  // ----- analytics & insights -----
  const [analytics, setAnalytics] = useState<AnalyticsDto>({
    totalCustomers: mockCustomers.length,
    newCustomers: mockCustomers.filter((c) => c.customerType === "new").length,
    regularCustomers: mockCustomers.filter((c) => c.customerType === "regular").length,
    vipCustomers: mockCustomers.filter((c) => c.customerType === "vip").length,
    premiumCustomers: mockCustomers.filter((c) => c.customerType === "premium").length,
    activeCustomers: mockCustomers.filter((c) => c.status === "active").length,
    totalRevenue: mockCustomers.reduce((s, c) => s + c.totalSpent, 0),
    averageCustomerValue:
      mockCustomers.length > 0 ? mockCustomers.reduce((s, c) => s + c.totalSpent, 0) / mockCustomers.length : 0,
    averageOrders: mockCustomers.length > 0 ? mockCustomers.reduce((s, c) => s + c.totalOrders, 0) / mockCustomers.length : 0,
  })

  const [insights, setInsights] = useState<InsightsDto>(() => {
    const topSpenders = [...mockCustomers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5)
    const frequentBuyers = [...mockCustomers].sort((a, b) => b.totalOrders - a.totalOrders).slice(0, 5)
    const recentCustomers = [...mockCustomers]
      .sort((a, b) => new Date(b.dateJoined).getTime() - new Date(a.dateJoined).getTime())
      .slice(0, 5)
    const loyaltyLeaders = [...mockCustomers].sort((a, b) => b.loyaltyPoints - a.loyaltyPoints).slice(0, 5)
    return { topSpenders, frequentBuyers, recentCustomers, loyaltyLeaders }
  })

  // ----- loading state -----
  const [loading, setLoading] = useState(false)

  // ===================== Helpers =====================
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price)

  const getCustomerTypeBadge = (type: Customer["customerType"]) => {
    const typeConfig = customerTypes.find((t) => t.value === type)
    if (!typeConfig) return null
    const Icon = typeConfig.icon
    return (
      <Badge className={`${typeConfig.color} whitespace-nowrap px-2 py-1 flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {typeConfig.label}
      </Badge>
    )
  }

  const getStatusBadge = (status: Customer["status"]) => {
    const statusConfig = customerStatuses.find((s) => s.value === status)
    if (!statusConfig) return null
    return <Badge className={`${statusConfig.color} whitespace-nowrap px-2 py-1`}>{statusConfig.label}</Badge>
  }

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalRows / itemsPerPage)), [totalRows, itemsPerPage])
  const startItem = totalRows === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalRows)

  const renderPaginationNumbers = () => {
    const pages: JSX.Element[] = []
    const showEllipsis = totalPages > 7

    if (!showEllipsis) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(
          <PaginationItem key={i}>
            <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
              {i}
            </PaginationLink>
          </PaginationItem>,
        )
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(
            <PaginationItem key={i}>
              <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
                {i}
              </PaginationLink>
            </PaginationItem>,
          )
        }
        pages.push(<PaginationEllipsis key="ellipsis1" />)
        pages.push(
          <PaginationItem key={totalPages}>
            <PaginationLink
              onClick={() => setCurrentPage(totalPages)}
              isActive={currentPage === totalPages}
              className="cursor-pointer"
            >
              {totalPages}
            </PaginationLink>
          </PaginationItem>,
        )
      } else if (currentPage >= totalPages - 3) {
        pages.push(
          <PaginationItem key={1}>
            <PaginationLink onClick={() => setCurrentPage(1)} isActive={currentPage === 1} className="cursor-pointer">
              1
            </PaginationLink>
          </PaginationItem>,
        )
        pages.push(<PaginationEllipsis key="ellipsis1" />)
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(
            <PaginationItem key={i}>
              <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
                {i}
              </PaginationLink>
            </PaginationItem>,
          )
        }
      } else {
        pages.push(
          <PaginationItem key={1}>
            <PaginationLink onClick={() => setCurrentPage(1)} isActive={currentPage === 1} className="cursor-pointer">
              1
            </PaginationLink>
          </PaginationItem>,
        )
        pages.push(<PaginationEllipsis key="ellipsis1" />)
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(
            <PaginationItem key={i}>
              <PaginationLink onClick={() => setCurrentPage(i)} isActive={currentPage === i} className="cursor-pointer">
                {i}
              </PaginationLink>
            </PaginationItem>,
          )
        }
        pages.push(<PaginationEllipsis key="ellipsis2" />)
        pages.push(
          <PaginationItem key={totalPages}>
            <PaginationLink
              onClick={() => setCurrentPage(totalPages)}
              isActive={currentPage === totalPages}
              className="cursor-pointer"
            >
              {totalPages}
            </PaginationLink>
          </PaginationItem>,
        )
      }
    }

    return pages
  }

  // ===================== Fetchers =====================
  const buildQuery = () => {
    const q = new URLSearchParams()
    if (searchTerm) q.set("search", searchTerm)
    // Ưu tiên tab nếu có
    const type = activeTab !== "all" ? activeTab : filters.customerType
    if (type && type !== "all") q.set("type", type)
    if (filters.status !== "all") q.set("status", filters.status)
    if (filters.dateFrom) q.set("dateFrom", filters.dateFrom)
    if (filters.dateTo) q.set("dateTo", filters.dateTo)
    if (filters.minSpent) q.set("minSpent", filters.minSpent)
    if (filters.maxSpent) q.set("maxSpent", filters.maxSpent)
    q.set("page", String(currentPage))
    q.set("pageSize", String(itemsPerPage))
    return q.toString()
  }

  const fetchList = async () => {
    // Nếu chưa cấu hình API_BASE => giữ mock
    if (!API_BASE) {
      setCustomers(mockCustomers.slice(0, itemsPerPage))
      setTotalRows(mockCustomers.length)
      return
    }

    setLoading(true)
    setSelectedCustomers([])
    try {
      const qs = buildQuery()
      const res = await fetch(`${API}?${qs}`, { cache: "no-store" })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: PagedResult<Customer> = await res.json()
      setCustomers(data.items)
      setTotalRows(data.total)
    } catch (err) {
      console.error(err)
      // Fallback mock để UI không vỡ
      setCustomers(mockCustomers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage))
      setTotalRows(mockCustomers.length)
      toast({ title: "Không thể tải danh sách khách hàng", description: "Đang dùng dữ liệu tạm.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const fetchAnalytics = async () => {
    if (!API_BASE) return
    try {
      const res = await fetch(`${API}/analytics`, { cache: "no-store" })
      if (!res.ok) throw new Error()
      const a: AnalyticsDto = await res.json()
      setAnalytics(a)
    } catch {
      // fallback giữ nguyên analytics từ mock
    }
  }

  const fetchInsights = async () => {
    if (!API_BASE) return
    try {
      const res = await fetch(`${API}/insights?take=5`, { cache: "no-store" })
      if (!res.ok) throw new Error()
      const i: InsightsDto = await res.json()
      setInsights(i)
    } catch {
      // fallback từ mock đã set
    }
  }

  const fetchDetail = async (id: string) => {
    if (!API_BASE) {
      const found = mockCustomers.find((c) => c.id === id)
      if (found) setSelectedCustomer(found)
      return
    }
    try {
      const res = await fetch(`${API}/${id}`, { cache: "no-store" })
      if (!res.ok) throw new Error()
      const detail: Customer = await res.json()
      setSelectedCustomer(detail)
    } catch {
      toast({ title: "Không thể tải chi tiết khách hàng", variant: "destructive" })
    }
  }

  // ===================== Effects =====================
  useEffect(() => {
    // load list mỗi khi filter/search/tab/page/pageSize thay đổi
    fetchList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, activeTab, filters.customerType, filters.status, filters.dateFrom, filters.dateTo, filters.minSpent, filters.maxSpent, currentPage, itemsPerPage])

  useEffect(() => {
    fetchAnalytics()
    fetchInsights()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ===================== Actions =====================
  const handlePageSizeChange = (newSize: string) => {
    setItemsPerPage(Number.parseInt(newSize))
    setCurrentPage(1)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedCustomers(customers.map((c) => c.id))
    else setSelectedCustomers([])
  }

  const handleSelectCustomer = (customerId: string, checked: boolean) => {
    if (checked) setSelectedCustomers((prev) => [...prev, customerId])
    else setSelectedCustomers((prev) => prev.filter((id) => id !== customerId))
  }

  const handleViewCustomer = async (customer: Customer) => {
    setIsDetailModalOpen(true)
    await fetchDetail(customer.id)
  }

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    birthDate: "",
    gender: "",
    notes: "",
  })

  const handleCreateCustomer = async () => {
    if (!newCustomer.name || !newCustomer.email || !newCustomer.phone) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    if (!API_BASE) {
      // fallback thêm tạm vào UI (mock)
      const customer: Customer = {
        id: Date.now().toString(),
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        address: newCustomer.address,
        dateJoined: new Date().toISOString().split("T")[0],
        totalOrders: 0,
        totalSpent: 0,
        averageOrderValue: 0,
        customerType: "new",
        status: "active",
        loyaltyPoints: 0,
        birthDate: newCustomer.birthDate,
        gender: newCustomer.gender as Customer["gender"],
        notes: newCustomer.notes,
        orders: [],
        favoriteCategories: [],
      }
      setCustomers((prev) => [customer, ...prev])
      setIsCreateModalOpen(false)
      setNewCustomer({ name: "", email: "", phone: "", address: "", birthDate: "", gender: "", notes: "" })
      toast({ title: "Thành công", description: "Thêm khách hàng mới (tạm) thành công" })
      return
    }

    try {
      const res = await fetch(`${API}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCustomer),
      })
      if (!res.ok) throw new Error()
      toast({ title: "Thành công", description: "Thêm khách hàng mới thành công" })
      setIsCreateModalOpen(false)
      setNewCustomer({ name: "", email: "", phone: "", address: "", birthDate: "", gender: "", notes: "" })
      setCurrentPage(1)
      fetchList()
      fetchAnalytics()
      fetchInsights()
    } catch {
      toast({ title: "Không thể tạo khách hàng", variant: "destructive" })
    }
  }

  const handleEditCustomer = (customer: Customer) => {
    setEditCustomer(customer)
    setIsEditModalOpen(true)
  }

  const handleSaveEditCustomer = async () => {
    if (!editCustomer) return

    if (!API_BASE) {
      setCustomers((prev) => prev.map((c) => (c.id === editCustomer.id ? editCustomer : c)))
      setIsEditModalOpen(false)
      setEditCustomer(null)
      toast({ title: "Lưu tạm trên UI (mock)" })
      return
    }

    try {
      const res = await fetch(`${API}/${editCustomer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editCustomer),
      })
      if (!res.ok) throw new Error()
      toast({ title: "Đã cập nhật khách hàng" })
      setIsEditModalOpen(false)
      setEditCustomer(null)
      fetchList()
      fetchAnalytics()
      fetchInsights()
    } catch {
      toast({ title: "Không thể cập nhật", variant: "destructive" })
    }
  }

  const handleExportCustomers = async (tab: string) => {
    // xuất excel theo filter hiện tại (server)
    if (!API_BASE) {
      toast({ title: "Chưa cấu hình API", description: "Không thể xuất Excel khi dùng mock.", variant: "destructive" })
      return
    }
    const qs = buildQuery()
    const url = `${API}/export/excel?${qs}&full=true`
    window.open(url, "_blank")
  }

  // ===================== UI =====================
  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Quản lý Khách hàng</h1>
            <p className="text-sm text-gray-500">Phân loại và phân tích hành vi khách hàng</p>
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
            <span className="text-gray-900 font-medium">Khách hàng</span>
          </div>

          {/* Analytics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng khách hàng</p>
                  <p className="text-2xl font-bold">{analytics.totalCustomers}</p>
                  <p className="text-xs text-green-600">Hoạt động: {analytics.activeCustomers}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng doanh thu</p>
                  <p className="text-xl font-bold text-green-600">{formatPrice(analytics.totalRevenue)}</p>
                  <p className="text-xs text-gray-500">TB/KH: {formatPrice(analytics.averageCustomerValue)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">VIP & Premium</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {analytics.vipCustomers + analytics.premiumCustomers}
                  </p>
                  <p className="text-xs text-purple-600">
                    VIP: {analytics.vipCustomers} | Premium: {analytics.premiumCustomers}
                  </p>
                </div>
                <Crown className="h-8 w-8 text-purple-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Khách mới</p>
                  <p className="text-2xl font-bold text-blue-600">{analytics.newCustomers}</p>
                  <p className="text-xs text-gray-500">TB đơn hàng: {analytics.averageOrders.toFixed(1)}</p>
                </div>
                <UserPlus className="h-8 w-8 text-blue-600" />
              </div>
            </Card>
          </div>

          {/* Customer Behavior Analysis */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold">Top Khách hàng Chi tiêu</h3>
              </div>
              <div className="space-y-2">
                {insights.topSpenders.map((customer, index) => (
                  <div key={customer.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <div>
                        <div className="font-medium text-sm">{customer.name}</div>
                        <div className="text-xs text-gray-500">{customer.totalOrders} đơn hàng</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600 text-sm">{formatPrice(customer.totalSpent)}</div>
                      {getCustomerTypeBadge(customer.customerType)}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <ShoppingBag className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold">Khách hàng Mua nhiều</h3>
              </div>
              <div className="space-y-2">
                {insights.frequentBuyers.map((customer, index) => (
                  <div key={customer.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <div>
                        <div className="font-medium text-sm">{customer.name}</div>
                        <div className="text-xs text-gray-500">TB: {formatPrice(customer.averageOrderValue)}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-blue-600 text-sm">{customer.totalOrders} đơn</div>
                      {getCustomerTypeBadge(customer.customerType)}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Customer Segmentation */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold">Phân khúc Khách hàng</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <UserPlus className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">{analytics.newCustomers}</div>
                <div className="text-sm text-gray-600">Khách mới</div>
                <Progress value={(analytics.newCustomers / Math.max(1, analytics.totalCustomers)) * 100} className="mt-2 h-2" />
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">{analytics.regularCustomers}</div>
                <div className="text-sm text-gray-600">Khách thường</div>
                <Progress value={(analytics.regularCustomers / Math.max(1, analytics.totalCustomers)) * 100} className="mt-2 h-2" />
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <Star className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-600">{analytics.vipCustomers}</div>
                <div className="text-sm text-gray-600">VIP</div>
                <Progress value={(analytics.vipCustomers / Math.max(1, analytics.totalCustomers)) * 100} className="mt-2 h-2" />
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <Crown className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-yellow-600">{analytics.premiumCustomers}</div>
                <div className="text-sm text-gray-600">Premium</div>
                <Progress value={(analytics.premiumCustomers / Math.max(1, analytics.totalCustomers)) * 100} className="mt-2 h-2" />
              </div>
            </div>
          </Card>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Danh sách Khách hàng</h2>
                <p className="text-sm text-gray-600">Quản lý và phân loại khách hàng</p>
              </div>
            </div>
          </div>

          {/* Customer Tabs */}
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as any); setCurrentPage(1) }}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">Tất cả ({analytics.totalCustomers})</TabsTrigger>
              <TabsTrigger value="new">Mới ({analytics.newCustomers})</TabsTrigger>
              <TabsTrigger value="regular">Thường ({analytics.regularCustomers})</TabsTrigger>
              <TabsTrigger value="vip">VIP ({analytics.vipCustomers})</TabsTrigger>
              <TabsTrigger value="premium">Premium ({analytics.premiumCustomers})</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {/* Toolbar */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="flex flex-col sm:flex-row gap-3 flex-1">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="🔍 Tìm kiếm khách hàng..."
                          value={searchTerm}
                          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                          className="pl-9"
                        />
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setIsFilterOpen(true)}>
                        <Filter className="w-4 h-4 mr-2" />
                        Lọc
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Thêm KH
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleExportCustomers(activeTab)}>
                        <Download className="w-4 h-4 mr-2" />
                        Xuất Excel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Customer Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="w-12">
                            <Checkbox
                              checked={selectedCustomers.length === customers.length && customers.length > 0}
                              onCheckedChange={handleSelectAll}
                            />
                          </TableHead>
                          <TableHead className="font-semibold">Khách hàng</TableHead>
                          <TableHead className="font-semibold">Liên hệ</TableHead>
                          <TableHead className="font-semibold text-center">Phân loại</TableHead>
                          <TableHead className="font-semibold text-right">Tổng chi tiêu</TableHead>
                          <TableHead className="font-semibold text-center">Đơn hàng</TableHead>
                          <TableHead className="font-semibold text-center">Điểm tích lũy</TableHead>
                          <TableHead className="font-semibold">Đơn cuối</TableHead>
                          <TableHead className="font-semibold text-center">Trạng thái</TableHead>
                          <TableHead className="font-semibold text-center">Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {!loading && customers.map((customer) => (
                          <TableRow key={customer.id} className="hover:bg-gray-50">
                            <TableCell>
                              <Checkbox
                                checked={selectedCustomers.includes(customer.id)}
                                onCheckedChange={(checked) => handleSelectCustomer(customer.id, checked as boolean)}
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                  <Users className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">{customer.name}</div>
                                  <div className="text-xs text-gray-500">Tham gia: {customer.dateJoined}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div className="flex items-center gap-1 mb-1">
                                  <Phone className="w-3 h-3 text-gray-400" />
                                  <span>{customer.phone}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-gray-400" />
                                  <span className="truncate max-w-[150px]">{customer.email}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{getCustomerTypeBadge(customer.customerType)}</TableCell>
                            <TableCell className="text-right">
                              <div className="font-bold text-green-600">{formatPrice(customer.totalSpent)}</div>
                              <div className="text-xs text-gray-500">TB: {formatPrice(customer.averageOrderValue)}</div>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                {customer.totalOrders} đơn
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-1">
                                <Award className="w-4 h-4 text-yellow-600" />
                                <span className="font-medium text-yellow-600">{customer.loyaltyPoints}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">
                              {customer.lastOrderDate ? (
                                <div>
                                  <div>{customer.lastOrderDate}</div>
                                  <div className="text-xs text-gray-500">
                                    {Math.floor(
                                      (new Date().getTime() - new Date(customer.lastOrderDate).getTime()) /
                                        (1000 * 60 * 60 * 24),
                                    )}{" "}
                                    ngày trước
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-400">Chưa có</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">{getStatusBadge(customer.status)}</TableCell>
                            <TableCell>
                              <div className="flex items-center justify-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewCustomer(customer)}
                                  className="h-8 w-8 p-0"
                                  title="Xem chi tiết"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditCustomer(customer)}
                                  className="h-8 w-8 p-0 bg-transparent"
                                  title="Chỉnh sửa"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {loading && (
                          <TableRow>
                            <TableCell colSpan={10} className="text-center py-10 text-gray-500">
                              Đang tải dữ liệu...
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  {totalPages > 1 && (
                    <div className="p-4 border-t bg-gray-50">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Page size selector and pagination info */}
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <span>Hiển thị:</span>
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
                            <span>khách hàng</span>
                          </div>
                          <div className="hidden sm:block">
                            Hiển thị {startItem} đến {endItem} trong tổng số {totalRows} khách hàng
                          </div>
                        </div>

                        {/* Pagination controls */}
                        <Pagination>
                          <PaginationContent>
                            {/* First page button */}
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

                            {/* Previous button */}
                            <PaginationItem>
                              <PaginationPrevious
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                              />
                            </PaginationItem>

                            {/* Page numbers with ellipsis */}
                            {renderPaginationNumbers()}

                            {/* Next button */}
                            <PaginationItem>
                              <PaginationNext
                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                className={
                                  currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"
                                }
                              />
                            </PaginationItem>

                            {/* Last page button */}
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

                      {/* Mobile pagination info */}
                      <div className="sm:hidden text-center text-sm text-gray-600 mt-2">
                        Trang {currentPage} / {totalPages} - {totalRows} khách hàng
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Customer Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Hồ sơ Khách hàng - {selectedCustomer?.name}
            </DialogTitle>
            <DialogDescription>Thông tin chi tiết và lịch sử mua hàng</DialogDescription>
          </DialogHeader>

          {selectedCustomer && (
            <div className="space-y-6">
              {/* Customer Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Users className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-lg">{selectedCustomer.name}</h3>
                    {getCustomerTypeBadge(selectedCustomer.customerType)}
                    <div className="mt-2 text-sm text-gray-600">
                      <div className="flex items-center justify-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>Tham gia: {selectedCustomer.dateJoined}</span>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Thông tin Liên hệ</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span>{selectedCustomer.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span>{selectedCustomer.email}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                      <span>{selectedCustomer.address}</span>
                    </div>
                    {selectedCustomer.birthDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span>Sinh nhật: {selectedCustomer.birthDate}</span>
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Thống kê Mua hàng</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tổng chi tiêu:</span>
                      <span className="font-bold text-green-600">{formatPrice(selectedCustomer.totalSpent)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Số đơn hàng:</span>
                      <span className="font-medium">{selectedCustomer.totalOrders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Giá trị TB:</span>
                      <span className="font-medium">{formatPrice(selectedCustomer.averageOrderValue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Điểm tích lũy:</span>
                      <span className="font-medium text-yellow-600 flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        {selectedCustomer.loyaltyPoints}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Purchase Behavior */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3">Hành vi Mua hàng</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium mb-2">Danh mục Yêu thích</h5>
                    <div className="flex flex-wrap gap-2">
                      {selectedCustomer.favoriteCategories.map((category) => (
                        <Badge key={category} variant="outline" className="bg-blue-50 text-blue-700">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="font-medium mb-2">Tần suất Mua hàng</h5>
                    <div className="text-sm text-gray-600">
                      {selectedCustomer.lastOrderDate ? (
                        <div>
                          Đơn hàng cuối: {selectedCustomer.lastOrderDate}
                          <br />
                          Khoảng cách:{" "}
                          {Math.floor(
                            (new Date().getTime() - new Date(selectedCustomer.lastOrderDate).getTime()) /
                              (1000 * 60 * 60 * 24),
                          )}{" "}
                          ngày
                        </div>
                      ) : (
                        "Chưa có đơn hàng gần đây"
                      )}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Recent Orders */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3">Đơn hàng Gần đây</h4>
                {selectedCustomer.orders.length > 0 ? (
                  <div className="space-y-2">
                    {selectedCustomer.orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div>
                          <div className="font-medium">{order.id}</div>
                          <div className="text-sm text-gray-500">{order.orderDate}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{formatPrice(order.totalAmount)}</div>
                          <Badge variant="outline" className="bg-green-50 text-green-700">
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>Chưa có đơn hàng nào</p>
                  </div>
                )}
              </Card>

              {/* Notes */}
              {selectedCustomer.notes && (
                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Ghi chú</h4>
                  <p className="text-gray-700">{selectedCustomer.notes}</p>
                </Card>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            <Button onClick={() => { if (selectedCustomer) handleEditCustomer(selectedCustomer) }}>
              <Edit className="w-4 h-4 mr-2" />
              Chỉnh sửa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Customer Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-600" />
              Thêm Khách hàng Mới
            </DialogTitle>
            <DialogDescription>Nhập thông tin khách hàng mới</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer-name">
                Họ tên <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customer-name"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Nhập họ tên khách hàng"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">
                Số điện thoại <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customer-phone"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="Nhập số điện thoại"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customer-email"
                type="email"
                value={newCustomer.email}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="Nhập email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-birth">Ngày sinh</Label>
              <Input
                id="customer-birth"
                type="date"
                value={newCustomer.birthDate}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, birthDate: e.target.value }))}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="customer-address">Địa chỉ</Label>
              <Input
                id="customer-address"
                value={newCustomer.address}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Nhập địa chỉ"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-gender">Giới tính</Label>
              <Select
                value={newCustomer.gender}
                onValueChange={(value) => setNewCustomer((prev) => ({ ...prev, gender: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn giới tính" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Nam</SelectItem>
                  <SelectItem value="female">Nữ</SelectItem>
                  <SelectItem value="other">Khác</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="customer-notes">Ghi chú</Label>
              <Textarea
                id="customer-notes"
                value={newCustomer.notes}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Ghi chú về khách hàng..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleCreateCustomer}>
              <UserPlus className="w-4 h-4 mr-2" />
              Thêm khách hàng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Customer Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa khách hàng</DialogTitle>
            <DialogDescription>Cập nhật thông tin khách hàng</DialogDescription>
          </DialogHeader>

          {editCustomer && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-customer-name">
                  Họ tên <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="edit-customer-name"
                  value={editCustomer.name}
                  onChange={(e) => setEditCustomer((prev) => (prev ? { ...prev, name: e.target.value } : null))}
                  placeholder="Nhập họ tên khách hàng"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-customer-phone">
                  Số điện thoại <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="edit-customer-phone"
                  value={editCustomer.phone}
                  onChange={(e) => setEditCustomer((prev) => (prev ? { ...prev, phone: e.target.value } : null))}
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-customer-email">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="edit-customer-email"
                  type="email"
                  value={editCustomer.email}
                  onChange={(e) => setEditCustomer((prev) => (prev ? { ...prev, email: e.target.value } : null))}
                  placeholder="Nhập email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-customer-birth">Ngày sinh</Label>
                <Input
                  id="edit-customer-birth"
                  type="date"
                  value={editCustomer.birthDate}
                  onChange={(e) => setEditCustomer((prev) => (prev ? { ...prev, birthDate: e.target.value } : null))}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-customer-address">Địa chỉ</Label>
                <Input
                  id="edit-customer-address"
                  value={editCustomer.address}
                  onChange={(e) => setEditCustomer((prev) => (prev ? { ...prev, address: e.target.value } : null))}
                  placeholder="Nhập địa chỉ"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-customer-gender">Giới tính</Label>
                <Select
                  value={editCustomer.gender}
                  onValueChange={(value) => setEditCustomer((prev) => (prev ? { ...prev, gender: value as any } : null))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Nam</SelectItem>
                    <SelectItem value="female">Nữ</SelectItem>
                    <SelectItem value="other">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-customer-notes">Ghi chú</Label>
                <Textarea
                  id="edit-customer-notes"
                  value={editCustomer.notes}
                  onChange={(e) => setEditCustomer((prev) => (prev ? { ...prev, notes: e.target.value } : null))}
                  placeholder="Ghi chú về khách hàng..."
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleSaveEditCustomer}>
              <Save className="w-4 h-4 mr-2" />
              Lưu thay đổi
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
              Bộ lọc Khách hàng
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label>Phân loại khách hàng</Label>
              <Select
                value={filters.customerType}
                onValueChange={(value) => { setFilters((prev) => ({ ...prev, customerType: value })); setCurrentPage(1) }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {customerTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => { setFilters((prev) => ({ ...prev, status: value })); setCurrentPage(1) }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {customerStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Khoảng thời gian tham gia</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => { setFilters((prev) => ({ ...prev, dateFrom: e.target.value })); setCurrentPage(1) }}
                />
                <Input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => { setFilters((prev) => ({ ...prev, dateTo: e.target.value })); setCurrentPage(1) }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Khoảng chi tiêu</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Từ"
                  value={filters.minSpent}
                  onChange={(e) => { setFilters((prev) => ({ ...prev, minSpent: e.target.value })); setCurrentPage(1) }}
                />
                <Input
                  placeholder="Đến"
                  value={filters.maxSpent}
                  onChange={(e) => { setFilters((prev) => ({ ...prev, maxSpent: e.target.value })); setCurrentPage(1) }}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ customerType: "all", status: "all", dateFrom: "", dateTo: "", minSpent: "", maxSpent: "", location: "" })
                  setActiveTab("all")
                  setSearchTerm("")
                  setItemsPerPage(5)
                  setCurrentPage(1)
                }}
                className="flex-1"
              >
                Đặt lại
              </Button>
              <Button onClick={() => setIsFilterOpen(false)} className="flex-1">
                Áp dụng
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
