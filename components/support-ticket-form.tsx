"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Upload, CheckCircle, AlertCircle, Phone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FormData {
  fullName: string
  email: string
  title: string
  description: string
  orderCode: string
  file: File | null
  honeypot: string // Hidden field for spam protection
}

interface FormErrors {
  fullName?: string
  email?: string
  title?: string
  description?: string
  file?: string
  general?: string
}

export default function SupportTicketForm() {
  const { toast } = useToast()
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    title: "",
    description: "",
    orderCode: "",
    file: null,
    honeypot: "",
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [ticketId, setTicketId] = useState("")

  // Simulate user being logged in (you can replace this with actual auth logic)
  const isLoggedIn = false // Change to true to test auto-fill
  const userInfo = {
    fullName: "Nguyễn Văn A",
    email: "user@example.com",
    recentOrders: ["DH-2024-001", "DH-2024-002", "DH-2024-003", "DH-2024-004"],
  }

  // Auto-fill user info if logged in
  useState(() => {
    if (isLoggedIn) {
      setFormData((prev) => ({
        ...prev,
        fullName: userInfo.fullName,
        email: userInfo.email,
      }))
    }
  })

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Check honeypot (spam protection)
    if (formData.honeypot) {
      newErrors.general = "Phát hiện spam. Vui lòng thử lại."
      setErrors(newErrors)
      return false
    }

    // Required fields
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Vui lòng nhập họ và tên"
    } else if (formData.fullName.length > 100) {
      newErrors.fullName = "Họ và tên không được vượt quá 100 ký tự"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ"
    }

    if (!formData.title.trim()) {
      newErrors.title = "Vui lòng nhập tiêu đề"
    } else if (formData.title.length > 200) {
      newErrors.title = "Tiêu đề không được vượt quá 200 ký tự"
    }

    if (!formData.description.trim()) {
      newErrors.description = "Vui lòng mô tả chi tiết vấn đề"
    } else if (formData.description.length > 2000) {
      newErrors.description = "Mô tả không được vượt quá 2000 ký tự"
    }

    // File validation
    if (formData.file) {
      const maxSize = 5 * 1024 * 1024 // 5MB
      const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "application/pdf"]

      if (formData.file.size > maxSize) {
        newErrors.file = "Kích thước file không được vượt quá 5MB"
      } else if (!allowedTypes.includes(formData.file.type)) {
        newErrors.file = "Chỉ chấp nhận file PNG, JPG, JPEG hoặc PDF"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFormData((prev) => ({ ...prev, file }))
    if (errors.file) {
      setErrors((prev) => ({ ...prev, file: undefined }))
    }
  }

  const generateTicketId = (): string => {
    const timestamp = Date.now().toString().slice(-6)
    return `TK-${timestamp}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      // Simulate API call
      const formDataToSend = new FormData()
      formDataToSend.append("fullName", formData.fullName)
      formDataToSend.append("email", formData.email)
      formDataToSend.append("title", formData.title)
      formDataToSend.append("description", formData.description)
      formDataToSend.append("orderCode", formData.orderCode)
      if (formData.file) {
        formDataToSend.append("file", formData.file)
      }

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Simulate random error (remove in production)
      if (Math.random() < 0.1) {
        throw new Error("Lỗi mạng, vui lòng thử lại")
      }

      const newTicketId = generateTicketId()
      setTicketId(newTicketId)
      setIsSubmitted(true)

      toast({
        title: "Gửi yêu cầu thành công!",
        description: `Mã ticket của bạn là #${newTicketId}`,
      })
    } catch (error) {
      setErrors({
        general: error instanceof Error ? error.message : "Có lỗi xảy ra, vui lòng thử lại",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="container mx-auto text-center space-y-6">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Đã nhận yêu cầu hỗ trợ</h3>
              <p className="text-muted-foreground mb-4">
                Mã ticket: <span className="font-mono font-semibold">#{ticketId}</span>
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                Chúng tôi sẽ phản hồi qua email trong thời gian sớm nhất. Vui lòng kiểm tra hộp thư và thư mục spam.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="outline" onClick={() => (window.location.href = "/")}>
                Về trang chủ
              </Button>
              <Button variant="outline" onClick={() => (window.location.href = "/orders")}>
                Lịch sử đơn hàng
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-4xl mx-auto my-5 px-4 sm:px-6 lg:px-8">
      <CardHeader>
        <CardTitle>Thông tin yêu cầu hỗ trợ</CardTitle>
        <CardDescription>Hãy trình bày rõ vấn đề, các bước đã thử và đính kèm ảnh minh họa nếu có</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Honeypot field - hidden from users */}
          <input
            type="text"
            name="website"
            value={formData.honeypot}
            onChange={(e) => handleInputChange("honeypot", e.target.value)}
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
          />

          {errors.general && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">
                Họ và tên <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                placeholder="Nhập họ và tên đầy đủ"
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                className={errors.fullName ? "border-destructive" : ""}
              />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">
              Tiêu đề <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Tóm tắt ngắn gọn vấn đề cần hỗ trợ"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Mô tả chi tiết <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Mô tả chi tiết vấn đề bạn gặp phải, các bước đã thử và kết quả mong muốn..."
              rows={6}
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className={errors.description ? "border-destructive" : ""}
            />
            <p className="text-xs text-muted-foreground">{formData.description.length}/2000 ký tự</p>
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="orderCode">Mã đơn hàng (tùy chọn)</Label>
            {isLoggedIn && userInfo.recentOrders.length > 0 ? (
              <Select value={formData.orderCode} onValueChange={(value) => handleInputChange("orderCode", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn mã đơn hàng hoặc nhập thủ công" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Không có mã đơn hàng</SelectItem>
                  {userInfo.recentOrders.map((orderCode) => (
                    <SelectItem key={orderCode} value={orderCode}>
                      {orderCode}
                    </SelectItem>
                  ))}
                  <SelectItem value="manual">Nhập mã khác...</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Select value={formData.orderCode} onValueChange={(value) => handleInputChange("orderCode", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn mã đơn hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Không có mã đơn hàng</SelectItem>
                  <SelectItem value="DH-2024-001">DH-2024-001</SelectItem>
                  <SelectItem value="DH-2024-002">DH-2024-002</SelectItem>
                  <SelectItem value="DH-2024-003">DH-2024-003</SelectItem>
                  <SelectItem value="DH-2023-999">DH-2023-999</SelectItem>
                  <SelectItem value="DH-2023-998">DH-2023-998</SelectItem>
                  <SelectItem value="manual">Nhập mã khác...</SelectItem>
                </SelectContent>
              </Select>
            )}
            {formData.orderCode === "manual" && (
              <Input
                placeholder="Nhập mã đơn hàng"
                onChange={(e) => handleInputChange("orderCode", e.target.value)}
                className="mt-2"
              />
            )}
            {isLoggedIn && userInfo.recentOrders.length > 0 ? (
              <div className="text-xs text-muted-foreground">
                Chọn từ {userInfo.recentOrders.length} đơn hàng gần đây hoặc nhập thủ công
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                Chọn mã đơn hàng có sẵn hoặc chọn "Nhập mã khác" để nhập thủ công
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">Đính kèm ảnh/tệp (tùy chọn)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file"
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={handleFileChange}
                className={errors.file ? "border-destructive" : ""}
              />
              <Upload className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">Chấp nhận PNG, JPG, PDF. Tối đa 5MB</p>
            {formData.file && (
              <p className="text-xs text-foreground">
                Đã chọn: {formData.file.name} ({(formData.file.size / 1024 / 1024).toFixed(2)}MB)
              </p>
            )}
            {errors.file && <p className="text-sm text-destructive">{errors.file}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              "Gửi yêu cầu hỗ trợ"
            )}
          </Button>

          <div className="border-t pt-4 space-y-3">
            <div className="text-xs text-muted-foreground">
              🔒 <strong>Cam kết bảo mật:</strong> Thông tin của bạn chỉ được sử dụng để hỗ trợ và không chia sẻ với bên
              thứ ba.
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span>
                Trường hợp khẩn cấp, gọi hotline: <strong>1900.5301</strong>
              </span>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
