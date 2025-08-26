"use client"

import { useState } from "react"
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  MessageSquare,
  Search,
  Filter,
  Eye,
  Edit,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Star,
  Home,
  ChevronRight,
  Download,
  FileText,
  Phone,
  Mail,
  User,
  MessageCircle,
  Send,
  Paperclip,
  Flag,
  TrendingUp,
  BarChart3,
  Plus,
  Settings,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface TicketMessage {
  id: string
  ticketId: string
  senderId: string
  senderName: string
  senderType: "customer" | "agent" | "system"
  message: string
  attachments?: string[]
  createdAt: string
  isInternal?: boolean
}

interface SupportTicket {
  id: string
  ticketNumber: string
  subject: string
  description: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  category: "technical" | "billing" | "product" | "shipping" | "general" | "complaint"
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in_progress" | "pending" | "resolved" | "closed" | "cancelled"
  assignedTo?: string
  assignedToName?: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  firstResponseAt?: string
  tags: string[]
  rating?: number
  feedback?: string
  messages: TicketMessage[]
  relatedOrderId?: string
  relatedProductId?: string
  estimatedResolutionTime?: string
  actualResolutionTime?: string
}

const mockTickets: SupportTicket[] = [
  {
    id: "1",
    ticketNumber: "TK-2024-001",
    subject: "Laptop không khởi động được",
    description: "Laptop ROG Strix G15 mua hôm qua không thể khởi động. Đèn nguồn sáng nhưng màn hình đen.",
    customerId: "CUST-001",
    customerName: "Nguyễn Văn An",
    customerEmail: "nguyenvanan@email.com",
    customerPhone: "0901234567",
    category: "technical",
    priority: "high",
    status: "in_progress",
    assignedTo: "AGENT-001",
    assignedToName: "Trần Thị Hỗ trợ",
    createdAt: "2024-01-20T09:30:00",
    updatedAt: "2024-01-20T14:15:00",
    firstResponseAt: "2024-01-20T10:00:00",
    tags: ["hardware", "laptop", "warranty"],
    relatedOrderId: "ORD-2024-001",
    relatedProductId: "PROD-001",
    estimatedResolutionTime: "24h",
    messages: [
      {
        id: "MSG-001",
        ticketId: "1",
        senderId: "CUST-001",
        senderName: "Nguyễn Văn An",
        senderType: "customer",
        message: "Laptop ROG Strix G15 mua hôm qua không thể khởi động. Đèn nguồn sáng nhưng màn hình đen.",
        createdAt: "2024-01-20T09:30:00",
      },
      {
        id: "MSG-002",
        ticketId: "1",
        senderId: "AGENT-001",
        senderName: "Trần Thị Hỗ trợ",
        senderType: "agent",
        message: "Chào anh An, cảm ơn anh đã liên hệ. Tôi sẽ hướng dẫn anh kiểm tra một số bước cơ bản trước.",
        createdAt: "2024-01-20T10:00:00",
      },
      {
        id: "MSG-003",
        ticketId: "1",
        senderId: "AGENT-001",
        senderName: "Trần Thị Hỗ trợ",
        senderType: "agent",
        message:
          "Anh vui lòng thử các bước sau:\n1. Tháo pin và cắm lại\n2. Giữ nút nguồn 30 giây\n3. Cắm sạc và thử khởi động lại",
        createdAt: "2024-01-20T10:05:00",
      },
    ],
  },
  {
    id: "2",
    ticketNumber: "TK-2024-002",
    subject: "Hóa đơn VAT chưa nhận được",
    description: "Đã mua PC Gaming từ 1 tuần nhưng chưa nhận được hóa đơn VAT. Cần gấp để báo cáo công ty.",
    customerId: "CUST-002",
    customerName: "Trần Thị Bình",
    customerEmail: "tranthibinh@email.com",
    customerPhone: "0912345678",
    category: "billing",
    priority: "medium",
    status: "pending",
    assignedTo: "AGENT-002",
    assignedToName: "Lê Văn Kế toán",
    createdAt: "2024-01-19T14:20:00",
    updatedAt: "2024-01-20T09:00:00",
    firstResponseAt: "2024-01-19T15:30:00",
    tags: ["invoice", "vat", "billing"],
    relatedOrderId: "ORD-2024-002",
    estimatedResolutionTime: "48h",
    messages: [
      {
        id: "MSG-004",
        ticketId: "2",
        senderId: "CUST-002",
        senderName: "Trần Thị Bình",
        senderType: "customer",
        message: "Đã mua PC Gaming từ 1 tuần nhưng chưa nhận được hóa đơn VAT. Cần gấp để báo cáo công ty.",
        createdAt: "2024-01-19T14:20:00",
      },
      {
        id: "MSG-005",
        ticketId: "2",
        senderId: "AGENT-002",
        senderName: "Lê Văn Kế toán",
        senderType: "agent",
        message: "Chào chị Bình, tôi đang kiểm tra thông tin đơn hàng và sẽ xuất hóa đơn VAT trong hôm nay.",
        createdAt: "2024-01-19T15:30:00",
      },
    ],
  },
  {
    id: "3",
    ticketNumber: "TK-2024-003",
    subject: "Yêu cầu đổi trả sản phẩm",
    description: "MacBook Pro 14 M3 có vết xước trên vỏ. Muốn đổi sang máy khác.",
    customerId: "CUST-003",
    customerName: "Lê Văn Cường",
    customerEmail: "levanc@email.com",
    customerPhone: "0923456789",
    category: "product",
    priority: "medium",
    status: "resolved",
    assignedTo: "AGENT-003",
    assignedToName: "Phạm Thị Bảo hành",
    createdAt: "2024-01-18T11:00:00",
    updatedAt: "2024-01-19T16:30:00",
    resolvedAt: "2024-01-19T16:30:00",
    firstResponseAt: "2024-01-18T11:45:00",
    tags: ["return", "exchange", "macbook"],
    relatedOrderId: "ORD-2024-003",
    relatedProductId: "PROD-003",
    estimatedResolutionTime: "72h",
    actualResolutionTime: "29h",
    rating: 5,
    feedback: "Hỗ trợ rất nhanh và chuyên nghiệp. Cảm ơn team!",
    messages: [],
  },
  {
    id: "4",
    ticketNumber: "TK-2024-004",
    subject: "Giao hàng chậm trễ",
    description: "Đơn hàng đã quá 5 ngày nhưng vẫn chưa nhận được hàng. Cần cập nhật tình trạng giao hàng.",
    customerId: "CUST-004",
    customerName: "Phạm Thị Dung",
    customerEmail: "phamthidung@email.com",
    customerPhone: "0934567890",
    category: "shipping",
    priority: "high",
    status: "open",
    createdAt: "2024-01-20T16:00:00",
    updatedAt: "2024-01-20T16:00:00",
    tags: ["shipping", "delay", "tracking"],
    relatedOrderId: "ORD-2024-005",
    estimatedResolutionTime: "24h",
    messages: [
      {
        id: "MSG-006",
        ticketId: "4",
        senderId: "CUST-004",
        senderName: "Phạm Thị Dung",
        senderType: "customer",
        message: "Đơn hàng đã quá 5 ngày nhưng vẫn chưa nhận được hàng. Cần cập nhật tình trạng giao hàng.",
        createdAt: "2024-01-20T16:00:00",
      },
    ],
  },
]

const ticketCategories = [
  { value: "technical", label: "Kỹ thuật", color: "bg-blue-100 text-blue-800", icon: Settings },
  { value: "billing", label: "Thanh toán", color: "bg-green-100 text-green-800", icon: FileText },
  { value: "product", label: "Sản phẩm", color: "bg-purple-100 text-purple-800", icon: Star },
  { value: "shipping", label: "Vận chuyển", color: "bg-orange-100 text-orange-800", icon: TrendingUp },
  { value: "general", label: "Chung", color: "bg-gray-100 text-gray-800", icon: MessageSquare },
  { value: "complaint", label: "Khiếu nại", color: "bg-red-100 text-red-800", icon: Flag },
]

const ticketPriorities = [
  { value: "low", label: "Thấp", color: "bg-gray-100 text-gray-800" },
  { value: "medium", label: "Trung bình", color: "bg-blue-100 text-blue-800" },
  { value: "high", label: "Cao", color: "bg-orange-100 text-orange-800" },
  { value: "urgent", label: "Khẩn cấp", color: "bg-red-100 text-red-800" },
]

const ticketStatuses = [
  { value: "open", label: "Mở", color: "bg-blue-100 text-blue-800", icon: MessageCircle },
  { value: "in_progress", label: "Đang xử lý", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  { value: "pending", label: "Chờ phản hồi", color: "bg-orange-100 text-orange-800", icon: AlertTriangle },
  { value: "resolved", label: "Đã giải quyết", color: "bg-green-100 text-green-800", icon: CheckCircle },
  { value: "closed", label: "Đã đóng", color: "bg-gray-100 text-gray-800", icon: XCircle },
  { value: "cancelled", label: "Đã hủy", color: "bg-red-100 text-red-800", icon: XCircle },
]

const agents = [
  { id: "AGENT-001", name: "Trần Thị Hỗ trợ", department: "Technical" },
  { id: "AGENT-002", name: "Lê Văn Kế toán", department: "Billing" },
  { id: "AGENT-003", name: "Phạm Thị Bảo hành", department: "Product" },
  { id: "AGENT-004", name: "Nguyễn Văn Giao hàng", department: "Shipping" },
]

export function SupportManagementContent() {
  const [tickets, setTickets] = useState<SupportTicket[]>(mockTickets)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTickets, setSelectedTickets] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  // New message state
  const [newMessage, setNewMessage] = useState("")
  const [isInternal, setIsInternal] = useState(false)

  // Create ticket form state
  const [newTicket, setNewTicket] = useState({
    subject: "",
    description: "",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    category: "general" as SupportTicket["category"],
    priority: "medium" as SupportTicket["priority"],
    assignedTo: "unassigned",
    tags: "",
  })

  // Filter state
  const [filters, setFilters] = useState({
    status: "all",
    category: "all",
    priority: "all",
    assignedTo: "all",
    dateFrom: "",
    dateTo: "",
  })

  const itemsPerPage = 10
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filters.status === "all" || ticket.status === filters.status
    const matchesCategory = filters.category === "all" || ticket.category === filters.category
    const matchesPriority = filters.priority === "all" || ticket.priority === filters.priority
    const matchesAssignee =
      filters.assignedTo === "all" ||
      (filters.assignedTo === "unassigned" ? !ticket.assignedTo : ticket.assignedTo === filters.assignedTo)
    const matchesTab = activeTab === "all" || ticket.status === activeTab

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority && matchesAssignee && matchesTab
  })

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedTickets = filteredTickets.slice(startIndex, startIndex + itemsPerPage)

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("vi-VN")
  }

  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Vừa xong"
    if (diffInHours < 24) return `${diffInHours} giờ trước`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} ngày trước`
  }

  const getCategoryBadge = (category: SupportTicket["category"]) => {
    const categoryConfig = ticketCategories.find((c) => c.value === category)
    if (!categoryConfig) return null

    const Icon = categoryConfig.icon
    return (
      <Badge className={`${categoryConfig.color} whitespace-nowrap px-2 py-1 flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {categoryConfig.label}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: SupportTicket["priority"]) => {
    const priorityConfig = ticketPriorities.find((p) => p.value === priority)
    if (!priorityConfig) return null

    return <Badge className={`${priorityConfig.color} whitespace-nowrap px-2 py-1`}>{priorityConfig.label}</Badge>
  }

  const getStatusBadge = (status: SupportTicket["status"]) => {
    const statusConfig = ticketStatuses.find((s) => s.value === status)
    if (!statusConfig) return null

    const Icon = statusConfig.icon
    return (
      <Badge className={`${statusConfig.color} whitespace-nowrap px-2 py-1 flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {statusConfig.label}
      </Badge>
    )
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTickets(paginatedTickets.map((t) => t.id))
    } else {
      setSelectedTickets([])
    }
  }

  const handleSelectTicket = (ticketId: string, checked: boolean) => {
    if (checked) {
      setSelectedTickets([...selectedTickets, ticketId])
    } else {
      setSelectedTickets(selectedTickets.filter((id) => id !== ticketId))
    }
  }

  const handleViewTicket = (ticket: SupportTicket) => {
    setSelectedTicket(ticket)
    setIsDetailModalOpen(true)
  }

  const handleSendMessage = () => {
    if (!selectedTicket || !newMessage.trim()) return

    const message: TicketMessage = {
      id: `MSG-${Date.now()}`,
      ticketId: selectedTicket.id,
      senderId: "AGENT-CURRENT",
      senderName: "Admin User",
      senderType: "agent",
      message: newMessage.trim(),
      createdAt: new Date().toISOString(),
      isInternal,
    }

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === selectedTicket.id
          ? {
              ...ticket,
              messages: [...ticket.messages, message],
              updatedAt: new Date().toISOString(),
              status: ticket.status === "open" ? "in_progress" : ticket.status,
            }
          : ticket,
      ),
    )

    setSelectedTicket((prev) =>
      prev
        ? {
            ...prev,
            messages: [...prev.messages, message],
            updatedAt: new Date().toISOString(),
          }
        : null,
    )

    setNewMessage("")
    setIsInternal(false)

    toast({
      title: "Đã gửi tin nhắn",
      description: isInternal ? "Ghi chú nội bộ đã được thêm" : "Tin nhắn đã được gửi đến khách hàng",
    })
  }

  const handleUpdateTicketStatus = (ticketId: string, newStatus: SupportTicket["status"]) => {
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              resolvedAt: newStatus === "resolved" ? new Date().toISOString() : ticket.resolvedAt,
            }
          : ticket,
      ),
    )

    if (selectedTicket?.id === ticketId) {
      setSelectedTicket((prev) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              updatedAt: new Date().toISOString(),
            }
          : null,
      )
    }

    toast({
      title: "Cập nhật thành công",
      description: `Ticket đã được chuyển sang trạng thái: ${ticketStatuses.find((s) => s.value === newStatus)?.label}`,
    })
  }

  const handleCreateTicket = async () => {
    if (!newTicket.subject || !newTicket.description || !newTicket.customerEmail) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    const ticket: SupportTicket = {
      id: Date.now().toString(),
      ticketNumber: `TK-2024-${String(tickets.length + 1).padStart(3, "0")}`,
      subject: newTicket.subject,
      description: newTicket.description,
      customerId: `CUST-${Date.now()}`,
      customerName: newTicket.customerName,
      customerEmail: newTicket.customerEmail,
      customerPhone: newTicket.customerPhone,
      category: newTicket.category,
      priority: newTicket.priority,
      status: "open",
      assignedTo: newTicket.assignedTo === "unassigned" ? undefined : newTicket.assignedTo,
      assignedToName:
        newTicket.assignedTo === "unassigned" ? undefined : agents.find((a) => a.id === newTicket.assignedTo)?.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: newTicket.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      messages: [
        {
          id: `MSG-${Date.now()}`,
          ticketId: Date.now().toString(),
          senderId: `CUST-${Date.now()}`,
          senderName: newTicket.customerName,
          senderType: "customer",
          message: newTicket.description,
          createdAt: new Date().toISOString(),
        },
      ],
    }

    setTickets([ticket, ...tickets])
    setIsCreateModalOpen(false)
    setNewTicket({
      subject: "",
      description: "",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      category: "general",
      priority: "medium",
      assignedTo: "unassigned",
      tags: "",
    })

    toast({
      title: "Thành công",
      description: `Ticket ${ticket.ticketNumber} đã được tạo`,
    })
  }

  // Analytics calculations
  const analytics = {
    totalTickets: tickets.length,
    openTickets: tickets.filter((t) => t.status === "open").length,
    inProgressTickets: tickets.filter((t) => t.status === "in_progress").length,
    pendingTickets: tickets.filter((t) => t.status === "pending").length,
    resolvedTickets: tickets.filter((t) => t.status === "resolved").length,
    closedTickets: tickets.filter((t) => t.status === "closed").length,
    averageResolutionTime: "24h",
    customerSatisfaction: 4.5,
    firstResponseTime: "2h",
    urgentTickets: tickets.filter((t) => t.priority === "urgent").length,
  }

  const categoryStats = ticketCategories.map((category) => ({
    ...category,
    count: tickets.filter((t) => t.category === category.value).length,
  }))

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Hỗ trợ Khách hàng</h1>
            <p className="text-sm text-gray-500">Quản lý ticket hỗ trợ và chăm sóc khách hàng</p>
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
            <span className="text-gray-900 font-medium">Hỗ trợ</span>
          </div>

          {/* Analytics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng ticket</p>
                  <p className="text-2xl font-bold">{analytics.totalTickets}</p>
                  <p className="text-xs text-blue-600">Mở: {analytics.openTickets}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đang xử lý</p>
                  <p className="text-2xl font-bold text-yellow-600">{analytics.inProgressTickets}</p>
                  <p className="text-xs text-orange-600">Chờ: {analytics.pendingTickets}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đã giải quyết</p>
                  <p className="text-2xl font-bold text-green-600">{analytics.resolvedTickets}</p>
                  <p className="text-xs text-gray-500">TB: {analytics.averageResolutionTime}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đánh giá</p>
                  <p className="text-2xl font-bold text-purple-600">{analytics.customerSatisfaction}/5</p>
                  <p className="text-xs text-purple-600">Phản hồi: {analytics.firstResponseTime}</p>
                </div>
                <Star className="h-8 w-8 text-purple-600" />
              </div>
            </Card>
          </div>

          {/* Category Statistics */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold">Phân loại Ticket</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {categoryStats.map((category) => {
                const Icon = category.icon
                return (
                  <div key={category.value} className="text-center p-3 bg-gray-50 rounded-lg">
                    <Icon className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                    <div className="text-lg font-bold">{category.count}</div>
                    <div className="text-xs text-gray-600">{category.label}</div>
                    <Progress value={(category.count / analytics.totalTickets) * 100} className="mt-2 h-1" />
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Danh sách Ticket</h2>
                <p className="text-sm text-gray-600">Quản lý và theo dõi ticket hỗ trợ</p>
              </div>
            </div>
          </div>

          {/* Ticket Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">Tất cả ({analytics.totalTickets})</TabsTrigger>
              <TabsTrigger value="open">Mở ({analytics.openTickets})</TabsTrigger>
              <TabsTrigger value="in_progress">Đang xử lý ({analytics.inProgressTickets})</TabsTrigger>
              <TabsTrigger value="pending">Chờ ({analytics.pendingTickets})</TabsTrigger>
              <TabsTrigger value="resolved">Giải quyết ({analytics.resolvedTickets})</TabsTrigger>
              <TabsTrigger value="closed">Đóng ({analytics.closedTickets})</TabsTrigger>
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
                          placeholder="🔍 Tìm kiếm ticket, khách hàng..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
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
                        Tạo Ticket
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Xuất Excel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tickets Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="w-12">
                            <Checkbox
                              checked={
                                selectedTickets.length === paginatedTickets.length && paginatedTickets.length > 0
                              }
                              onCheckedChange={handleSelectAll}
                            />
                          </TableHead>
                          <TableHead className="font-semibold">Ticket</TableHead>
                          <TableHead className="font-semibold">Khách hàng</TableHead>
                          <TableHead className="font-semibold text-center">Loại</TableHead>
                          <TableHead className="font-semibold text-center">Ưu tiên</TableHead>
                          <TableHead className="font-semibold text-center">Trạng thái</TableHead>
                          <TableHead className="font-semibold">Phụ trách</TableHead>
                          <TableHead className="font-semibold">Cập nhật</TableHead>
                          <TableHead className="font-semibold text-center">Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedTickets.map((ticket) => (
                          <TableRow key={ticket.id} className="hover:bg-gray-50">
                            <TableCell>
                              <Checkbox
                                checked={selectedTickets.includes(ticket.id)}
                                onCheckedChange={(checked) => handleSelectTicket(ticket.id, checked as boolean)}
                              />
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium text-blue-600">{ticket.ticketNumber}</div>
                                <div className="text-sm text-gray-900 font-medium">{ticket.subject}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {ticket.tags.map((tag) => (
                                    <Badge key={tag} variant="outline" className="mr-1 text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="bg-blue-100 text-blue-600">
                                    {ticket.customerName.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium text-sm">{ticket.customerName}</div>
                                  <div className="text-xs text-gray-500">{ticket.customerEmail}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{getCategoryBadge(ticket.category)}</TableCell>
                            <TableCell className="text-center">{getPriorityBadge(ticket.priority)}</TableCell>
                            <TableCell className="text-center">{getStatusBadge(ticket.status)}</TableCell>
                            <TableCell>
                              {ticket.assignedToName ? (
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarFallback className="bg-green-100 text-green-600 text-xs">
                                      {ticket.assignedToName.charAt(0)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm">{ticket.assignedToName}</span>
                                </div>
                              ) : (
                                <Badge variant="outline" className="text-gray-500">
                                  Chưa phân công
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">
                              <div>{getTimeAgo(ticket.updatedAt)}</div>
                              <div className="text-xs text-gray-500">{ticket.messages.length} tin nhắn</div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewTicket(ticket)}
                                  className="h-8 w-8 p-0"
                                  title="Xem chi tiết"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0 bg-transparent"
                                  title="Chỉnh sửa"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="p-4 border-t">
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious
                              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                              className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>

                          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            const page = i + 1
                            return (
                              <PaginationItem key={page}>
                                <PaginationLink
                                  onClick={() => setCurrentPage(page)}
                                  isActive={currentPage === page}
                                  className="cursor-pointer"
                                >
                                  {page}
                                </PaginationLink>
                              </PaginationItem>
                            )
                          })}

                          <PaginationItem>
                            <PaginationNext
                              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                              className={
                                currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"
                              }
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Ticket Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              {selectedTicket?.ticketNumber} - {selectedTicket?.subject}
            </DialogTitle>
            <DialogDescription>Chi tiết ticket hỗ trợ và lịch sử trao đổi</DialogDescription>
          </DialogHeader>

          {selectedTicket && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-4">
                {/* Ticket Info */}
                <Card className="p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{selectedTicket.subject}</h3>
                      <p className="text-gray-600 mt-2">{selectedTicket.description}</p>
                    </div>
                    <div className="flex gap-2">
                      {getCategoryBadge(selectedTicket.category)}
                      {getPriorityBadge(selectedTicket.priority)}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedTicket.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </Card>

                {/* Messages */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-4">Lịch sử trao đổi ({selectedTicket.messages.length})</h4>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {selectedTicket.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${message.senderType === "agent" ? "flex-row-reverse" : ""}`}
                      >
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarFallback
                            className={
                              message.senderType === "customer"
                                ? "bg-blue-100 text-blue-600"
                                : message.senderType === "agent"
                                  ? "bg-green-100 text-green-600"
                                  : "bg-gray-100 text-gray-600"
                            }
                          >
                            {message.senderName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`flex-1 ${message.senderType === "agent" ? "text-right" : ""}`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{message.senderName}</span>
                            <span className="text-xs text-gray-500">{formatDateTime(message.createdAt)}</span>
                            {message.isInternal && (
                              <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700">
                                Nội bộ
                              </Badge>
                            )}
                          </div>
                          <div
                            className={`p-3 rounded-lg text-sm ${
                              message.senderType === "customer"
                                ? "bg-blue-50 text-blue-900"
                                : message.senderType === "agent"
                                  ? "bg-green-50 text-green-900"
                                  : "bg-gray-50 text-gray-900"
                            } ${message.isInternal ? "border-l-4 border-yellow-400" : ""}`}
                          >
                            {message.message.split("\n").map((line, index) => (
                              <div key={index}>{line}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Reply Form */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-4">Phản hồi</h4>
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Nhập tin nhắn phản hồi..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      rows={4}
                    />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="internal" checked={isInternal} onCheckedChange={setIsInternal} />
                          <Label htmlFor="internal" className="text-sm">
                            Ghi chú nội bộ
                          </Label>
                        </div>
                        <Button variant="outline" size="sm">
                          <Paperclip className="w-4 h-4 mr-2" />
                          Đính kèm
                        </Button>
                      </div>
                      <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                        <Send className="w-4 h-4 mr-2" />
                        Gửi
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                {/* Status Actions */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Trạng thái</h4>
                  <div className="space-y-2">
                    {getStatusBadge(selectedTicket.status)}
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {ticketStatuses.map((status) => (
                        <Button
                          key={status.value}
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleUpdateTicketStatus(selectedTicket.id, status.value as SupportTicket["status"])
                          }
                          disabled={selectedTicket.status === status.value}
                          className="text-xs"
                        >
                          {status.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Customer Info */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Thông tin Khách hàng</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{selectedTicket.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{selectedTicket.customerEmail}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{selectedTicket.customerPhone}</span>
                    </div>
                  </div>
                </Card>

                {/* Ticket Details */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Chi tiết Ticket</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tạo lúc:</span>
                      <span>{formatDateTime(selectedTicket.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cập nhật:</span>
                      <span>{formatDateTime(selectedTicket.updatedAt)}</span>
                    </div>
                    {selectedTicket.firstResponseAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phản hồi đầu:</span>
                        <span>{formatDateTime(selectedTicket.firstResponseAt)}</span>
                      </div>
                    )}
                    {selectedTicket.resolvedAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Giải quyết:</span>
                        <span>{formatDateTime(selectedTicket.resolvedAt)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phụ trách:</span>
                      <span>{selectedTicket.assignedToName || "Chưa phân công"}</span>
                    </div>
                  </div>
                </Card>

                {/* Related Info */}
                {(selectedTicket.relatedOrderId || selectedTicket.relatedProductId) && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3">Liên quan</h4>
                    <div className="space-y-2 text-sm">
                      {selectedTicket.relatedOrderId && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Đơn hàng:</span>
                          <Badge variant="outline" className="text-xs">
                            {selectedTicket.relatedOrderId}
                          </Badge>
                        </div>
                      )}
                      {selectedTicket.relatedProductId && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Sản phẩm:</span>
                          <Badge variant="outline" className="text-xs">
                            {selectedTicket.relatedProductId}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* Rating & Feedback */}
                {selectedTicket.rating && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3">Đánh giá</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < selectedTicket.rating! ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                        <span className="text-sm ml-2">{selectedTicket.rating}/5</span>
                      </div>
                      {selectedTicket.feedback && (
                        <p className="text-sm text-gray-600 italic">"{selectedTicket.feedback}"</p>
                      )}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            <Button>
              <Edit className="w-4 h-4 mr-2" />
              Chỉnh sửa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Ticket Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Tạo Ticket Hỗ trợ Mới
            </DialogTitle>
            <DialogDescription>Tạo ticket hỗ trợ cho khách hàng</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ticket-subject">
                Tiêu đề <span className="text-red-500">*</span>
              </Label>
              <Input
                id="ticket-subject"
                value={newTicket.subject}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, subject: e.target.value }))}
                placeholder="Mô tả ngắn gọn vấn đề"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-category">
                Loại hỗ trợ <span className="text-red-500">*</span>
              </Label>
              <Select
                value={newTicket.category}
                onValueChange={(value: SupportTicket["category"]) =>
                  setNewTicket((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ticketCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-name">
                Tên khách hàng <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customer-name"
                value={newTicket.customerName}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, customerName: e.target.value }))}
                placeholder="Họ tên khách hàng"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customer-email"
                type="email"
                value={newTicket.customerEmail}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, customerEmail: e.target.value }))}
                placeholder="email@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">Số điện thoại</Label>
              <Input
                id="customer-phone"
                value={newTicket.customerPhone}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, customerPhone: e.target.value }))}
                placeholder="0901234567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-priority">Mức độ ưu tiên</Label>
              <Select
                value={newTicket.priority}
                onValueChange={(value: SupportTicket["priority"]) =>
                  setNewTicket((prev) => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ticketPriorities.map((priority) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="assigned-to">Phân công cho</Label>
              <Select
                value={newTicket.assignedTo}
                onValueChange={(value) => setNewTicket((prev) => ({ ...prev, assignedTo: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn nhân viên" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Chưa phân công</SelectItem>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.name} ({agent.department})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-tags">Tags</Label>
              <Input
                id="ticket-tags"
                value={newTicket.tags}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, tags: e.target.value }))}
                placeholder="warranty, laptop, urgent (phân cách bằng dấu phẩy)"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="ticket-description">
                Mô tả chi tiết <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="ticket-description"
                value={newTicket.description}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Mô tả chi tiết vấn đề khách hàng gặp phải..."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleCreateTicket}>
              <Plus className="w-4 h-4 mr-2" />
              Tạo Ticket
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
              Bộ lọc Ticket
            </SheetTitle>
            <SheetDescription>Lọc ticket theo các tiêu chí</SheetDescription>
          </SheetHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  {ticketStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Loại hỗ trợ</Label>
              <Select
                value={filters.category}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả loại" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả loại</SelectItem>
                  {ticketCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Mức độ ưu tiên</Label>
              <Select
                value={filters.priority}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả mức độ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả mức độ</SelectItem>
                  {ticketPriorities.map((priority) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Người phụ trách</Label>
              <Select
                value={filters.assignedTo}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, assignedTo: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="unassigned">Chưa phân công</SelectItem>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.name}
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
                  onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
                />
                <Input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() =>
                  setFilters({
                    status: "all",
                    category: "all",
                    priority: "all",
                    assignedTo: "all",
                    dateFrom: "",
                    dateTo: "",
                  })
                }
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
