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
import { Switch } from "@/components/ui/switch"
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
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import {
  FileText,
  Search,
  Filter,
  Eye,
  Download,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Home,
  ChevronRight,
  Mail,
  Phone,
  DollarSign,
  TrendingUp,
  Calculator,
  Users,
  Plus,
  Settings,
  Printer,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface InvoiceItem {
  id: string
  productName: string
  quantity: number
  unitPrice: number
  total: number
  taxRate: number
  taxAmount: number
}

interface Invoice {
  id: string
  invoiceNumber: string
  orderId: string
  customerName: string
  customerPhone: string
  customerEmail: string
  customerAddress: string
  customerTaxCode?: string
  items: InvoiceItem[]
  subtotal: number
  taxAmount: number
  totalAmount: number
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled" | "refunded"
  paymentStatus: "pending" | "paid" | "partial" | "failed" | "refunded"
  paymentMethod: string
  dueDate: string
  issuedDate: string
  paidDate?: string
  sentDate?: string
  notes?: string
  emailSent: boolean
  remindersSent: number
}

const mockInvoices: Invoice[] = [
  {
    id: "1",
    invoiceNumber: "INV-2024-001",
    orderId: "ORD-2024-001",
    customerName: "Nguyễn Văn An",
    customerPhone: "0901234567",
    customerEmail: "nguyenvanan@email.com",
    customerAddress: "123 Đường ABC, Quận 1, TP.HCM",
    customerTaxCode: "0123456789",
    items: [
      {
        id: "1",
        productName: "Laptop Gaming ROG Strix G15",
        quantity: 1,
        unitPrice: 25000000,
        total: 25000000,
        taxRate: 10,
        taxAmount: 2500000,
      },
      {
        id: "2",
        productName: "Chuột Gaming Logitech G502",
        quantity: 1,
        unitPrice: 1500000,
        total: 1500000,
        taxRate: 10,
        taxAmount: 150000,
      },
    ],
    subtotal: 26500000,
    taxAmount: 2650000,
    totalAmount: 29150000,
    status: "sent",
    paymentStatus: "paid",
    paymentMethod: "Chuyển khoản",
    dueDate: "2024-02-15",
    issuedDate: "2024-01-15",
    paidDate: "2024-01-20",
    sentDate: "2024-01-15",
    emailSent: true,
    remindersSent: 0,
  },
  {
    id: "2",
    invoiceNumber: "INV-2024-002",
    orderId: "ORD-2024-002",
    customerName: "Trần Thị Bình",
    customerPhone: "0912345678",
    customerEmail: "tranthibinh@email.com",
    customerAddress: "456 Đường XYZ, Quận 3, TP.HCM",
    items: [
      {
        id: "3",
        productName: "PC Gaming Custom RTX 4080",
        quantity: 1,
        unitPrice: 45000000,
        total: 45000000,
        taxRate: 10,
        taxAmount: 4500000,
      },
    ],
    subtotal: 45000000,
    taxAmount: 4500000,
    totalAmount: 49500000,
    status: "sent",
    paymentStatus: "pending",
    paymentMethod: "Tiền mặt",
    dueDate: "2024-02-14",
    issuedDate: "2024-01-14",
    sentDate: "2024-01-14",
    emailSent: true,
    remindersSent: 1,
  },
  {
    id: "3",
    invoiceNumber: "INV-2024-003",
    orderId: "ORD-2024-003",
    customerName: "Lê Văn Cường",
    customerPhone: "0923456789",
    customerEmail: "levanc@email.com",
    customerAddress: "789 Đường DEF, Quận 7, TP.HCM",
    items: [
      {
        id: "4",
        productName: "MacBook Pro 14 M3",
        quantity: 1,
        unitPrice: 52000000,
        total: 52000000,
        taxRate: 10,
        taxAmount: 5200000,
      },
    ],
    subtotal: 52000000,
    taxAmount: 5200000,
    totalAmount: 57200000,
    status: "overdue",
    paymentStatus: "pending",
    paymentMethod: "Chuyển khoản",
    dueDate: "2024-01-20",
    issuedDate: "2024-01-16",
    sentDate: "2024-01-16",
    emailSent: true,
    remindersSent: 2,
  },
]

const invoiceStatuses = [
  { value: "draft", label: "Bản nháp", color: "bg-gray-100 text-gray-800" },
  { value: "sent", label: "Đã gửi", color: "bg-blue-100 text-blue-800" },
  { value: "paid", label: "Đã thanh toán", color: "bg-green-100 text-green-800" },
  { value: "overdue", label: "Quá hạn", color: "bg-red-100 text-red-800" },
  { value: "cancelled", label: "Đã hủy", color: "bg-gray-100 text-gray-800" },
  { value: "refunded", label: "Đã hoàn tiền", color: "bg-purple-100 text-purple-800" },
]

const paymentStatuses = [
  { value: "pending", label: "Chờ thanh toán", color: "bg-yellow-100 text-yellow-800" },
  { value: "paid", label: "Đã thanh toán", color: "bg-green-100 text-green-800" },
  { value: "partial", label: "Thanh toán một phần", color: "bg-orange-100 text-orange-800" },
  { value: "failed", label: "Thanh toán thất bại", color: "bg-red-100 text-red-800" },
  { value: "refunded", label: "Đã hoàn tiền", color: "bg-blue-100 text-blue-800" },
]

export function InvoiceManagementContent() {
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isEmailSettingsOpen, setIsEmailSettingsOpen] = useState(false)

  const [isCreateInvoiceOpen, setIsCreateInvoiceOpen] = useState(false)
  const [newInvoice, setNewInvoice] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    customerAddress: "",
    customerTaxCode: "",
    paymentMethod: "Chuyển khoản",
    dueDate: "",
    notes: "",
    items: [
      {
        productName: "",
        quantity: 1,
        unitPrice: 0,
        taxRate: 10,
      },
    ],
  })

  // Email settings state
  const [emailSettings, setEmailSettings] = useState({
    autoSend: true,
    sendOnComplete: true,
    sendReminders: true,
    reminderDays: 3,
    maxReminders: 3,
    emailTemplate: "default",
  })

  // Filter state
  const [filters, setFilters] = useState({
    status: "all",
    paymentStatus: "all",
    dateFrom: "",
    dateTo: "",
  })

  const itemsPerPage = 10
  const filteredInvoices = invoices.filter((invoice) => {
    return (
      (invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.orderId.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filters.status === "all" || invoice.status === filters.status) &&
      (filters.paymentStatus === "all" || invoice.paymentStatus === filters.paymentStatus)
    )
  })

  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + itemsPerPage)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price)
  }

  const getStatusBadge = (status: Invoice["status"]) => {
    const statusConfig = invoiceStatuses.find((s) => s.value === status)
    if (!statusConfig) return null

    return <Badge className={`${statusConfig.color} whitespace-nowrap px-2 py-1`}>{statusConfig.label}</Badge>
  }

  const getPaymentStatusBadge = (status: Invoice["paymentStatus"]) => {
    const statusConfig = paymentStatuses.find((s) => s.value === status)
    if (!statusConfig) return null

    return <Badge className={`${statusConfig.color} whitespace-nowrap px-2 py-1`}>{statusConfig.label}</Badge>
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedInvoices(paginatedInvoices.map((i) => i.id))
    } else {
      setSelectedInvoices([])
    }
  }

  const handleSelectInvoice = (invoiceId: string, checked: boolean) => {
    if (checked) {
      setSelectedInvoices([...selectedInvoices, invoiceId])
    } else {
      setSelectedInvoices(selectedInvoices.filter((id) => id !== invoiceId))
    }
  }

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsDetailModalOpen(true)
  }

  const handleDownloadPDF = (invoice: Invoice) => {
    toast({
      title: "Đang tải PDF",
      description: `Hóa đơn ${invoice.invoiceNumber} sẽ được tải xuống`,
    })
  }

  const handlePrintInvoice = (invoice: Invoice) => {
    toast({
      title: "Đang in hóa đơn",
      description: `Hóa đơn ${invoice.invoiceNumber} sẽ được in`,
    })
  }

  const handleSaveEmailSettings = () => {
    toast({
      title: "Cập nhật thành công",
      description: "Cài đặt email đã được lưu",
    })
    setIsEmailSettingsOpen(false)
  }

  // Analytics calculations
  const analytics = {
    totalInvoices: invoices.length,
    totalRevenue: invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
    totalTax: invoices.reduce((sum, inv) => sum + inv.taxAmount, 0),
    overdueInvoices: invoices.filter((inv) => inv.status === "overdue").length,
    paidRevenue: invoices.filter((inv) => inv.paymentStatus === "paid").reduce((sum, inv) => sum + inv.totalAmount, 0),
    pendingRevenue: invoices
      .filter((inv) => inv.paymentStatus === "pending")
      .reduce((sum, inv) => sum + inv.totalAmount, 0),
  }

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Quản lý Hóa đơn</h1>
            <p className="text-sm text-gray-500">Quản lý hóa đơn điện tử và phân tích doanh thu</p>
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
            <span className="text-gray-900 font-medium">Hóa đơn</span>
          </div>

          {/* Compact Analytics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng hóa đơn</p>
                  <p className="text-2xl font-bold">{analytics.totalInvoices}</p>
                  <p className="text-xs text-gray-500">Tất cả hóa đơn</p>
                </div>
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng doanh thu</p>
                  <p className="text-xl font-bold text-green-600">{formatPrice(analytics.totalRevenue)}</p>
                  <p className="text-xs text-green-600">Đã thu: {formatPrice(analytics.paidRevenue)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng thuế</p>
                  <p className="text-xl font-bold text-blue-600">{formatPrice(analytics.totalTax)}</p>
                  <p className="text-xs text-gray-500">VAT 10%</p>
                </div>
                <Calculator className="h-8 w-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Quá hạn</p>
                  <p className="text-2xl font-bold text-red-600">{analytics.overdueInvoices}</p>
                  <p className="text-xs text-red-600">Chưa thu: {formatPrice(analytics.pendingRevenue)}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </Card>
          </div>

          {/* Compact Revenue Analysis */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold">Phân tích Doanh thu</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Đã thanh toán</span>
                    <span className="font-medium text-green-600">{formatPrice(analytics.paidRevenue)}</span>
                  </div>
                  <Progress value={(analytics.paidRevenue / analytics.totalRevenue) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Chưa thanh toán</span>
                    <span className="font-medium text-yellow-600">{formatPrice(analytics.pendingRevenue)}</span>
                  </div>
                  <Progress value={(analytics.pendingRevenue / analytics.totalRevenue) * 100} className="h-2" />
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between font-medium">
                    <span>Tổng cộng</span>
                    <span className="text-blue-600">{formatPrice(analytics.totalRevenue)}</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Calculator className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold">Thống kê Thuế</h3>
              </div>
              <div className="space-y-3">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-xl font-bold text-blue-600">{formatPrice(analytics.totalTax)}</div>
                  <div className="text-sm text-gray-600">Tổng thuế VAT</div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Doanh thu trước thuế</span>
                    <span className="font-medium">{formatPrice(analytics.totalRevenue - analytics.totalTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thuế VAT (10%)</span>
                    <span className="font-medium text-blue-600">{formatPrice(analytics.totalTax)}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Compact Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Danh sách Hóa đơn</h2>
                <p className="text-sm text-gray-600">Quản lý và gửi hóa đơn điện tử</p>
              </div>
            </div>
          </div>

          {/* Compact Toolbar */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="🔍 Tìm kiếm hóa đơn, khách hàng..."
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
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => setIsEmailSettingsOpen(true)}>
                    <Settings className="w-4 h-4 mr-2" />
                    Cài đặt Email
                  </Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => setIsCreateInvoiceOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Tạo hóa đơn
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Compact Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedInvoices.length === paginatedInvoices.length && paginatedInvoices.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="font-semibold">Số HĐ</TableHead>
                      <TableHead className="font-semibold">Khách hàng</TableHead>
                      <TableHead className="font-semibold text-right">Tổng tiền</TableHead>
                      <TableHead className="font-semibold text-center">Trạng thái</TableHead>
                      <TableHead className="font-semibold text-center">Thanh toán</TableHead>
                      <TableHead className="font-semibold">Hạn TT</TableHead>
                      <TableHead className="font-semibold text-center">Email</TableHead>
                      <TableHead className="font-semibold text-center">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedInvoices.map((invoice) => (
                      <TableRow key={invoice.id} className="hover:bg-gray-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedInvoices.includes(invoice.id)}
                            onCheckedChange={(checked) => handleSelectInvoice(invoice.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">{invoice.customerName}</div>
                            <div className="text-xs text-gray-500">{invoice.customerPhone}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold text-blue-600">
                          {formatPrice(invoice.totalAmount)}
                        </TableCell>
                        <TableCell className="text-center">{getStatusBadge(invoice.status)}</TableCell>
                        <TableCell className="text-center">{getPaymentStatusBadge(invoice.paymentStatus)}</TableCell>
                        <TableCell className="text-sm">
                          {invoice.dueDate}
                          {new Date(invoice.dueDate) < new Date() && invoice.paymentStatus === "pending" && (
                            <div className="text-red-600 text-xs">Quá hạn</div>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {invoice.emailSent ? (
                            <CheckCircle className="w-4 h-4 text-green-600 mx-auto" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600 mx-auto" />
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewInvoice(invoice)}
                              className="h-8 w-8 p-0"
                              title="Xem chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadPDF(invoice)}
                              className="h-8 w-8 p-0"
                              title="Tải PDF"
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintInvoice(invoice)}
                              className="h-8 w-8 p-0"
                              title="In"
                            >
                              <Printer className="w-4 h-4" />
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
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Invoice Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Chi tiết Hóa đơn {selectedInvoice?.invoiceNumber}
            </DialogTitle>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-4">
              {/* Customer & Invoice Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold">Thông tin Khách hàng</h4>
                  <div className="text-sm space-y-1">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span>{selectedInvoice.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span>{selectedInvoice.customerPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span>{selectedInvoice.customerEmail}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold">Thông tin Hóa đơn</h4>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Số hóa đơn:</span>
                      <span className="font-medium">{selectedInvoice.invoiceNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ngày phát hành:</span>
                      <span>{selectedInvoice.issuedDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Hạn thanh toán:</span>
                      <span>{selectedInvoice.dueDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h4 className="font-semibold mb-2">Chi tiết Sản phẩm</h4>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead>Sản phẩm</TableHead>
                        <TableHead className="text-center">SL</TableHead>
                        <TableHead className="text-right">Đơn giá</TableHead>
                        <TableHead className="text-right">Thành tiền</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.productName}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatPrice(item.unitPrice)}</TableCell>
                          <TableCell className="text-right font-medium">{formatPrice(item.total)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Tổng trước thuế:</span>
                    <span className="font-medium">{formatPrice(selectedInvoice.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thuế VAT (10%):</span>
                    <span className="font-medium text-blue-600">{formatPrice(selectedInvoice.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="font-semibold">Tổng cộng:</span>
                    <span className="text-lg font-bold text-blue-600">{formatPrice(selectedInvoice.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            <Button onClick={() => selectedInvoice && handleDownloadPDF(selectedInvoice)}>
              <Download className="w-4 h-4 mr-2" />
              Tải PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Settings Modal */}
      <Dialog open={isEmailSettingsOpen} onOpenChange={setIsEmailSettingsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-600" />
              Cài đặt Email Tự động
            </DialogTitle>
            <DialogDescription>Cấu hình gửi email hóa đơn tự động</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Gửi email tự động</Label>
                  <p className="text-sm text-gray-500">Tự động gửi hóa đơn qua email khi tạo</p>
                </div>
                <Switch
                  checked={emailSettings.autoSend}
                  onCheckedChange={(checked) => setEmailSettings((prev) => ({ ...prev, autoSend: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Gửi khi đơn hàng hoàn thành</Label>
                  <p className="text-sm text-gray-500">Tự động gửi hóa đơn khi đơn hàng được giao thành công</p>
                </div>
                <Switch
                  checked={emailSettings.sendOnComplete}
                  onCheckedChange={(checked) => setEmailSettings((prev) => ({ ...prev, sendOnComplete: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Gửi email nhắc nhở</Label>
                  <p className="text-sm text-gray-500">Nhắc nhở thanh toán cho hóa đơn quá hạn</p>
                </div>
                <Switch
                  checked={emailSettings.sendReminders}
                  onCheckedChange={(checked) => setEmailSettings((prev) => ({ ...prev, sendReminders: checked }))}
                />
              </div>
            </div>

            {emailSettings.sendReminders && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium">Cài đặt Nhắc nhở</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reminder-days">Nhắc nhở sau (ngày)</Label>
                    <Input
                      id="reminder-days"
                      type="number"
                      min="1"
                      max="30"
                      value={emailSettings.reminderDays}
                      onChange={(e) =>
                        setEmailSettings((prev) => ({ ...prev, reminderDays: Number.parseInt(e.target.value) }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="max-reminders">Số lần nhắc tối đa</Label>
                    <Input
                      id="max-reminders"
                      type="number"
                      min="1"
                      max="10"
                      value={emailSettings.maxReminders}
                      onChange={(e) =>
                        setEmailSettings((prev) => ({ ...prev, maxReminders: Number.parseInt(e.target.value) }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email-template">Template Email</Label>
              <Select
                value={emailSettings.emailTemplate}
                onValueChange={(value) => setEmailSettings((prev) => ({ ...prev, emailTemplate: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Template mặc định</SelectItem>
                  <SelectItem value="formal">Template chính thức</SelectItem>
                  <SelectItem value="friendly">Template thân thiện</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Thống kê Email</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {invoices.filter((inv) => inv.emailSent).length}
                  </div>
                  <div className="text-blue-800">Đã gửi</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-yellow-600">
                    {invoices.filter((inv) => !inv.emailSent).length}
                  </div>
                  <div className="text-yellow-800">Chưa gửi</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">
                    {invoices.reduce((sum, inv) => sum + inv.remindersSent, 0)}
                  </div>
                  <div className="text-green-800">Nhắc nhở</div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEmailSettingsOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleSaveEmailSettings}>
              <Settings className="w-4 h-4 mr-2" />
              Lưu cài đặt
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
              Bộ lọc Hóa đơn
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label>Trạng thái hóa đơn</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  {invoiceStatuses.map((status) => (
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
                onValueChange={(value) => setFilters((prev) => ({ ...prev, paymentStatus: value }))}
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
                    paymentStatus: "all",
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

      {/* Create Invoice Modal */}
      <Dialog open={isCreateInvoiceOpen} onOpenChange={setIsCreateInvoiceOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Tạo Hóa đơn mới
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Thông tin Khách hàng</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer-name">Tên khách hàng *</Label>
                  <Input
                    id="customer-name"
                    value={newInvoice.customerName}
                    onChange={(e) => setNewInvoice((prev) => ({ ...prev, customerName: e.target.value }))}
                    placeholder="Nhập tên khách hàng"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer-phone">Số điện thoại *</Label>
                  <Input
                    id="customer-phone"
                    value={newInvoice.customerPhone}
                    onChange={(e) => setNewInvoice((prev) => ({ ...prev, customerPhone: e.target.value }))}
                    placeholder="Nhập số điện thoại"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer-email">Email</Label>
                  <Input
                    id="customer-email"
                    type="email"
                    value={newInvoice.customerEmail}
                    onChange={(e) => setNewInvoice((prev) => ({ ...prev, customerEmail: e.target.value }))}
                    placeholder="Nhập email khách hàng"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer-tax">Mã số thuế</Label>
                  <Input
                    id="customer-tax"
                    value={newInvoice.customerTaxCode}
                    onChange={(e) => setNewInvoice((prev) => ({ ...prev, customerTaxCode: e.target.value }))}
                    placeholder="Nhập mã số thuế (nếu có)"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer-address">Địa chỉ *</Label>
                <Input
                  id="customer-address"
                  value={newInvoice.customerAddress}
                  onChange={(e) => setNewInvoice((prev) => ({ ...prev, customerAddress: e.target.value }))}
                  placeholder="Nhập địa chỉ khách hàng"
                />
              </div>
            </div>

            {/* Invoice Details */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Thông tin Hóa đơn</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="payment-method">Phương thức thanh toán</Label>
                  <Select
                    value={newInvoice.paymentMethod}
                    onValueChange={(value) => setNewInvoice((prev) => ({ ...prev, paymentMethod: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Chuyển khoản">Chuyển khoản</SelectItem>
                      <SelectItem value="Tiền mặt">Tiền mặt</SelectItem>
                      <SelectItem value="Thẻ tín dụng">Thẻ tín dụng</SelectItem>
                      <SelectItem value="Ví điện tử">Ví điện tử</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="due-date">Hạn thanh toán</Label>
                  <Input
                    id="due-date"
                    type="date"
                    value={newInvoice.dueDate}
                    onChange={(e) => setNewInvoice((prev) => ({ ...prev, dueDate: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Ghi chú</Label>
                <Input
                  id="notes"
                  value={newInvoice.notes}
                  onChange={(e) => setNewInvoice((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Ghi chú thêm (tùy chọn)"
                />
              </div>
            </div>

            {/* Invoice Items */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-900">Chi tiết Sản phẩm</h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setNewInvoice((prev) => ({
                      ...prev,
                      items: [...prev.items, { productName: "", quantity: 1, unitPrice: 0, taxRate: 10 }],
                    }))
                  }
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Thêm sản phẩm
                </Button>
              </div>

              <div className="space-y-3">
                {newInvoice.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 border rounded-lg">
                    <div className="col-span-5">
                      <Label>Tên sản phẩm</Label>
                      <Input
                        value={item.productName}
                        onChange={(e) => {
                          const updatedItems = [...newInvoice.items]
                          updatedItems[index].productName = e.target.value
                          setNewInvoice((prev) => ({ ...prev, items: updatedItems }))
                        }}
                        placeholder="Nhập tên sản phẩm"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Số lượng</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const updatedItems = [...newInvoice.items]
                          updatedItems[index].quantity = Number.parseInt(e.target.value) || 1
                          setNewInvoice((prev) => ({ ...prev, items: updatedItems }))
                        }}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>Đơn giá (VND)</Label>
                      <Input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => {
                          const updatedItems = [...newInvoice.items]
                          updatedItems[index].unitPrice = Number.parseFloat(e.target.value) || 0
                          setNewInvoice((prev) => ({ ...prev, items: updatedItems }))
                        }}
                        placeholder="0"
                      />
                    </div>
                    <div className="col-span-1">
                      <Label>Thuế %</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={item.taxRate}
                        onChange={(e) => {
                          const updatedItems = [...newInvoice.items]
                          updatedItems[index].taxRate = Number.parseFloat(e.target.value) || 0
                          setNewInvoice((prev) => ({ ...prev, items: updatedItems }))
                        }}
                      />
                    </div>
                    <div className="col-span-1">
                      {newInvoice.items.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const updatedItems = newInvoice.items.filter((_, i) => i !== index)
                            setNewInvoice((prev) => ({ ...prev, items: updatedItems }))
                          }}
                          className="h-9 w-9 p-0"
                        >
                          ×
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Invoice Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h5 className="font-medium mb-3">Tổng kết</h5>
                <div className="space-y-2 text-sm">
                  {(() => {
                    const subtotal = newInvoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
                    const totalTax = newInvoice.items.reduce(
                      (sum, item) => sum + (item.quantity * item.unitPrice * item.taxRate) / 100,
                      0,
                    )
                    const total = subtotal + totalTax

                    return (
                      <>
                        <div className="flex justify-between">
                          <span>Tổng trước thuế:</span>
                          <span className="font-medium">{formatPrice(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tổng thuế VAT:</span>
                          <span className="font-medium text-blue-600">{formatPrice(totalTax)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t">
                          <span className="font-semibold">Tổng cộng:</span>
                          <span className="text-lg font-bold text-blue-600">{formatPrice(total)}</span>
                        </div>
                      </>
                    )
                  })()}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateInvoiceOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={() => {
                // Handle create invoice logic here
                toast({
                  title: "Tạo hóa đơn thành công",
                  description: "Hóa đơn mới đã được tạo và lưu vào hệ thống",
                })
                setIsCreateInvoiceOpen(false)
                // Reset form
                setNewInvoice({
                  customerName: "",
                  customerPhone: "",
                  customerEmail: "",
                  customerAddress: "",
                  customerTaxCode: "",
                  paymentMethod: "Chuyển khoản",
                  dueDate: "",
                  notes: "",
                  items: [{ productName: "", quantity: 1, unitPrice: 0, taxRate: 10 }],
                })
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Tạo hóa đơn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
