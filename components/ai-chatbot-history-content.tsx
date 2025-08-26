"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  MessageSquare,
  Search,
  Eye,
  Download,
  BarChart3,
  Clock,
  TrendingUp,
  Home,
  ChevronRight,
  Bot,
  User,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface ChatMessage {
  id: string
  type: "user" | "bot"
  content: string
  timestamp: string
}

interface ChatSession {
  id: string
  sessionId: string
  userId?: string
  userEmail?: string
  userName?: string
  startTime: string
  endTime?: string
  duration: number
  messageCount: number
  status: "active" | "completed" | "abandoned"
  satisfaction?: number
  intent?: string
  resolved: boolean
  messages: ChatMessage[]
}

const mockChatSessions: ChatSession[] = [
  {
    id: "1",
    sessionId: "sess_001",
    userId: "user_123",
    userEmail: "customer@email.com",
    userName: "Nguyễn Văn A",
    startTime: "2024-01-15 14:30:00",
    endTime: "2024-01-15 14:45:00",
    duration: 15,
    messageCount: 12,
    status: "completed",
    satisfaction: 5,
    intent: "Hỏi về sản phẩm",
    resolved: true,
    messages: [
      {
        id: "msg_1",
        type: "user",
        content: "Xin chào, tôi muốn tìm hiểu về laptop gaming",
        timestamp: "2024-01-15 14:30:00",
      },
      {
        id: "msg_2",
        type: "bot",
        content:
          "Xin chào! Tôi có thể giúp bạn tìm hiểu về laptop gaming. Bạn có ngân sách dự kiến và yêu cầu cụ thể nào không?",
        timestamp: "2024-01-15 14:30:15",
      },
      {
        id: "msg_3",
        type: "user",
        content: "Tôi cần laptop chơi game tầm 25-30 triệu",
        timestamp: "2024-01-15 14:31:00",
      },
      {
        id: "msg_4",
        type: "bot",
        content:
          "Với ngân sách 25-30 triệu, tôi khuyên bạn nên xem xét các dòng laptop gaming như ASUS ROG Strix, MSI Gaming hoặc Acer Predator. Bạn có muốn tôi giới thiệu chi tiết về từng dòng không?",
        timestamp: "2024-01-15 14:31:20",
      },
    ],
  },
  {
    id: "2",
    sessionId: "sess_002",
    startTime: "2024-01-15 16:20:00",
    endTime: "2024-01-15 16:25:00",
    duration: 5,
    messageCount: 6,
    status: "completed",
    satisfaction: 4,
    intent: "Hỏi về giá cả",
    resolved: true,
    messages: [
      {
        id: "msg_5",
        type: "user",
        content: "Laptop ASUS ROG Strix G15 giá bao nhiêu?",
        timestamp: "2024-01-15 16:20:00",
      },
      {
        id: "msg_6",
        type: "bot",
        content:
          "ASUS ROG Strix G15 hiện có giá từ 25.990.000 VND. Hiện tại có chương trình khuyến mãi giảm 2 triệu khi mua kèm phụ kiện. Bạn có muốn xem chi tiết cấu hình không?",
        timestamp: "2024-01-15 16:20:10",
      },
    ],
  },
  {
    id: "3",
    sessionId: "sess_003",
    startTime: "2024-01-15 18:10:00",
    duration: 0,
    messageCount: 3,
    status: "abandoned",
    intent: "Chào hỏi",
    resolved: false,
    messages: [
      {
        id: "msg_7",
        type: "user",
        content: "Hi",
        timestamp: "2024-01-15 18:10:00",
      },
      {
        id: "msg_8",
        type: "bot",
        content:
          "Xin chào! Tôi là trợ lý AI của PCBEST. Tôi có thể giúp bạn tìm hiểu về sản phẩm và dịch vụ. Bạn cần hỗ trợ gì?",
        timestamp: "2024-01-15 18:10:05",
      },
    ],
  },
]

const statusConfig = {
  active: { label: "Đang hoạt động", color: "bg-green-100 text-green-800" },
  completed: { label: "Hoàn thành", color: "bg-blue-100 text-blue-800" },
  abandoned: { label: "Bỏ dở", color: "bg-red-100 text-red-800" },
}

export function AIChatbotHistoryContent() {
  const [sessions, setSessions] = useState<ChatSession[]>(mockChatSessions)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSessions, setSelectedSessions] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  // Filter state
  const [filters, setFilters] = useState({
    status: "all",
    intent: "all",
    dateFrom: "",
    dateTo: "",
    resolved: "all",
  })

  const itemsPerPage = 10
  const filteredSessions = sessions.filter((session) => {
    return (
      (session.sessionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.userEmail?.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filters.status === "all" || session.status === filters.status) &&
      (filters.intent === "all" || session.intent === filters.intent) &&
      (filters.resolved === "all" ||
        (filters.resolved === "true" && session.resolved) ||
        (filters.resolved === "false" && !session.resolved))
    )
  })

  const totalPages = Math.ceil(filteredSessions.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedSessions = filteredSessions.slice(startIndex, startIndex + itemsPerPage)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedSessions(paginatedSessions.map((s) => s.id))
    } else {
      setSelectedSessions([])
    }
  }

  const handleSelectSession = (sessionId: string, checked: boolean) => {
    if (checked) {
      setSelectedSessions([...selectedSessions, sessionId])
    } else {
      setSelectedSessions(selectedSessions.filter((id) => id !== sessionId))
    }
  }

  const handleViewSession = (session: ChatSession) => {
    setSelectedSession(session)
    setIsDetailModalOpen(true)
  }

  const handleExportData = () => {
    toast({
      title: "Xuất dữ liệu",
      description: "Dữ liệu lịch sử chat sẽ được xuất ra file CSV",
    })
  }

  // Analytics calculations
  const analytics = {
    totalSessions: sessions.length,
    completedSessions: sessions.filter((s) => s.status === "completed").length,
    averageDuration: Math.round(sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length),
    averageSatisfaction:
      sessions.filter((s) => s.satisfaction).reduce((sum, s) => sum + (s.satisfaction || 0), 0) /
      sessions.filter((s) => s.satisfaction).length,
    resolvedRate: (sessions.filter((s) => s.resolved).length / sessions.length) * 100,
    totalMessages: sessions.reduce((sum, s) => sum + s.messageCount, 0),
  }

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} phút`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const renderSatisfactionStars = (rating?: number) => {
    if (!rating) return <span className="text-gray-400">Chưa đánh giá</span>
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={`text-sm ${i < rating ? "text-yellow-400" : "text-gray-300"}`}>
            ★
          </span>
        ))}
        <span className="text-sm text-gray-600 ml-1">({rating}/5)</span>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Lịch sử AI Chatbot</h1>
            <p className="text-sm text-gray-500">Theo dõi và phân tích các cuộc trò chuyện với AI</p>
          </div>
          <Button onClick={handleExportData}>
            <Download className="w-4 h-4 mr-2" />
            Xuất dữ liệu
          </Button>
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
            <span>AI Chatbot</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Lịch sử</span>
          </div>

          {/* Analytics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng phiên chat</p>
                  <p className="text-2xl font-bold">{analytics.totalSessions}</p>
                  <p className="text-xs text-gray-500">Hoàn thành: {analytics.completedSessions}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Thời gian TB</p>
                  <p className="text-2xl font-bold">{analytics.averageDuration}m</p>
                  <p className="text-xs text-gray-500">Trung bình mỗi phiên</p>
                </div>
                <Clock className="h-8 w-8 text-green-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tỷ lệ giải quyết</p>
                  <p className="text-2xl font-bold">{analytics.resolvedRate.toFixed(1)}%</p>
                  <p className="text-xs text-gray-500">Vấn đề được giải quyết</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đánh giá TB</p>
                  <p className="text-2xl font-bold">{analytics.averageSatisfaction.toFixed(1)}/5</p>
                  <p className="text-xs text-gray-500">Mức độ hài lòng</p>
                </div>
                <BarChart3 className="h-8 w-8 text-yellow-600" />
              </div>
            </Card>
          </div>

          {/* Filters and Search */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="🔍 Tìm kiếm phiên chat, người dùng..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select
                      value={filters.status}
                      onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tất cả</SelectItem>
                        <SelectItem value="active">Đang hoạt động</SelectItem>
                        <SelectItem value="completed">Hoàn thành</SelectItem>
                        <SelectItem value="abandoned">Bỏ dở</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={filters.resolved}
                      onValueChange={(value) => setFilters((prev) => ({ ...prev, resolved: value }))}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Giải quyết" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tất cả</SelectItem>
                        <SelectItem value="true">Đã giải quyết</SelectItem>
                        <SelectItem value="false">Chưa giải quyết</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sessions Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedSessions.length === paginatedSessions.length && paginatedSessions.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="font-semibold">Phiên chat</TableHead>
                      <TableHead className="font-semibold">Người dùng</TableHead>
                      <TableHead className="font-semibold">Thời gian</TableHead>
                      <TableHead className="font-semibold text-center">Tin nhắn</TableHead>
                      <TableHead className="font-semibold text-center">Trạng thái</TableHead>
                      <TableHead className="font-semibold text-center">Đánh giá</TableHead>
                      <TableHead className="font-semibold text-center">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedSessions.map((session) => (
                      <TableRow key={session.id} className="hover:bg-gray-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedSessions.includes(session.id)}
                            onCheckedChange={(checked) => handleSelectSession(session.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{session.sessionId}</div>
                            <div className="text-xs text-gray-500">{session.intent || "Không xác định"}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{session.userName || "Khách vãng lai"}</div>
                            <div className="text-xs text-gray-500">{session.userEmail || "Không có email"}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="text-sm">{session.startTime}</div>
                            <div className="text-xs text-gray-500">
                              {session.duration > 0 ? formatDuration(session.duration) : "< 1 phút"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{session.messageCount}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={statusConfig[session.status].color}>
                            {statusConfig[session.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">{renderSatisfactionStars(session.satisfaction)}</TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewSession(session)}
                            className="h-8 w-8 p-0"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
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

      {/* Session Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Chi tiết Phiên chat {selectedSession?.sessionId}
            </DialogTitle>
            <DialogDescription>Xem lại toàn bộ cuộc trò chuyện và thông tin phiên chat</DialogDescription>
          </DialogHeader>

          {selectedSession && (
            <div className="space-y-6">
              {/* Session Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Thông tin Phiên</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>ID Phiên:</span>
                      <span className="font-medium">{selectedSession.sessionId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thời gian bắt đầu:</span>
                      <span>{selectedSession.startTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thời gian kết thúc:</span>
                      <span>{selectedSession.endTime || "Chưa kết thúc"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thời lượng:</span>
                      <span>{formatDuration(selectedSession.duration)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Số tin nhắn:</span>
                      <span className="font-medium">{selectedSession.messageCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trạng thái:</span>
                      <Badge className={statusConfig[selectedSession.status].color}>
                        {statusConfig[selectedSession.status].label}
                      </Badge>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Thông tin Người dùng</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Tên:</span>
                      <span className="font-medium">{selectedSession.userName || "Khách vãng lai"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Email:</span>
                      <span>{selectedSession.userEmail || "Không có"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Intent:</span>
                      <span className="font-medium">{selectedSession.intent || "Không xác định"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Đã giải quyết:</span>
                      <Badge variant={selectedSession.resolved ? "default" : "destructive"}>
                        {selectedSession.resolved ? "Có" : "Không"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Đánh giá:</span>
                      <div>{renderSatisfactionStars(selectedSession.satisfaction)}</div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Chat Messages */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Lịch sử Trò chuyện</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {selectedSession.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            message.type === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {message.type === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                            <span className="text-xs opacity-75">
                              {message.type === "user" ? "Người dùng" : "AI Bot"}
                            </span>
                            <span className="text-xs opacity-75">{message.timestamp}</span>
                          </div>
                          <p className="text-sm">{message.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            <Button
              onClick={() => {
                toast({
                  title: "Xuất cuộc trò chuyện",
                  description: "Cuộc trò chuyện sẽ được xuất ra file PDF",
                })
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Xuất PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
