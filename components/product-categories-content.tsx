"use client"

import { useState, useEffect } from "react"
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
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog"
import { Separator } from "@/components/ui/separator"
import {
  Palette,
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  GripVertical,
  Settings,
  Home,
  ChevronRight,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface ThemeField {
  id: string
  name: string
  type: "text" | "number" | "image" | "boolean"
  required: boolean
  hasDescription: boolean
  description?: string
}

interface Theme {
  id: string
  name: string
  productType: string
  description?: string
  fieldCount: number
  createdAt: string
  fields: ThemeField[]
  categoryID?: number
}

const fieldTypes = [
  { value: "text", label: "Text (Văn bản)" },
  { value: "number", label: "Number (Số)" },
  { value: "image", label: "Image (Hình ảnh)" },
  { value: "boolean", label: "Boolean (Có/Không)" },
]

// map FE -> BE datatype
const toBackendType = (t: ThemeField["type"]) =>
  t === "image" ? "image-url" : t === "text" ? "string" : t

// map BE -> FE datatype
const fromBackendType = (dt: string): ThemeField["type"] => {
  const v = (dt || "").toLowerCase()
  if (v === "string" || v === "text") return "text"
  if (v === "number" || v === "int") return "number"
  if (v === "boolean" || v === "bool") return "boolean"
  return "image" // image-url -> image
}

export function ProductCategoriesContent() {
  const [themes, setThemes] = useState<Theme[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTheme, setEditingTheme] = useState<Theme | null>(null)
  const [deleteThemeId, setDeleteThemeId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const [categories, setCategories] = useState<{ categoryID: number; categoryName: string; parentCategoryID?: number }[]>([])

  const [formData, setFormData] = useState({
    name: "",
    productType: "",
    description: "",
    fields: [] as ThemeField[],
    categoryID: undefined as number | undefined,
  })

  const [newField, setNewField] = useState({
    name: "",
    type: "text" as ThemeField["type"],
    required: false,
    hasDescription: false,
    description: "",
  })

  const itemsPerPage = 20

  // --------- Helpers to load categories (dynamic) ----------
  async function fetchAvailableCategories(includeForThemeId?: string) {
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL
      const url = includeForThemeId
        ? `${base}/api/Themes/Categories?includeForThemeId=${encodeURIComponent(includeForThemeId)}`
        : `${base}/api/Themes/Categories`
      const res = await fetch(url)
      if (!res.ok) throw new Error(await res.text().catch(() => "Không thể tải danh mục"))
      const data = await res.json()
      setCategories(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Lỗi tải categories:", err)
      toast({ title: "Lỗi", description: "Không thể tải danh mục", variant: "destructive" })
      setCategories([])
    }
  }

  // Fetch themes list (server-side pagination)
  const fetchThemes = async () => {
    setIsLoading(true)
    try {
      const q = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Themes?search=${encodeURIComponent(
        searchTerm || ""
      )}&page=${currentPage}&pageSize=${itemsPerPage}`
      const res = await fetch(q)
      if (!res.ok) throw new Error("Lỗi tải themes")
      const data = await res.json()

      const mapped: Theme[] = (data.items || []).map((t: any) => ({
        id: (t.themeID ?? t.ThemeID ?? "").toString(),
        name: t.themeName ?? t.ThemeName ?? "",
        productType: t.category?.categoryName ?? t.category?.CategoryName ?? "",
        description: t.description ?? t.Description ?? "",
        fieldCount: t.fieldCount ?? t.FieldCount ?? 0,
        createdAt: (t.createdDate ?? t.CreatedDate ?? "").toString().split("T")[0] || "",
        categoryID: t.category?.categoryID ?? t.category?.CategoryID,
        fields: [], // only load details when editing
      }))

      setThemes(mapped)
      setTotalPages(Math.max(1, Math.ceil((data.total ?? 0) / itemsPerPage)))
    } catch (error) {
      console.error(error)
      toast({ title: "Lỗi", description: "Không thể tải danh sách theme", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // reset page when search changes
    setCurrentPage(1)
  }, [searchTerm])

  useEffect(() => {
    fetchThemes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, searchTerm])

  const resetForm = () => {
    setFormData({
      name: "",
      productType: "",
      description: "",
      fields: [],
      categoryID: undefined,
    })
    setNewField({
      name: "",
      type: "text",
      required: false,
      hasDescription: false,
      description: "",
    })
    setEditingTheme(null)
  }

  const openCreateModal = () => {
    resetForm()
    setIsModalOpen(true)
    // load ONLY available categories (no include id)
    fetchAvailableCategories().catch(() => {})
  }

  const openEditModal = async (theme: Theme) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Themes/${theme.id}`)
      if (!res.ok) throw new Error("Không tải được chi tiết theme")
      const detail = await res.json()

      const fields: ThemeField[] = (detail.fields ?? []).map((f: any) => ({
        id: (f.specKeyID ?? f.SpecKeyID ?? f.specKeyId ?? Date.now()).toString(),
        name: f.keyName ?? f.KeyName ?? "",
        type: fromBackendType((f.dataType ?? f.DataType ?? "").toString()),
        required: !!(f.isRequired ?? f.IsRequired),
        hasDescription: !!(f.validationRules ?? f.ValidationRules),
        description: (f.validationRules ?? f.ValidationRules) ?? "",
      }))

      setFormData({
        name: detail.themeName ?? detail.ThemeName ?? "",
        productType: detail.category?.categoryName ?? detail.category?.CategoryName ?? "",
        description: detail.description ?? detail.Description ?? "",
        fields,
        categoryID: detail.category?.categoryID ?? detail.category?.CategoryID,
      })
      setEditingTheme({
        id: theme.id,
        name: detail.themeName ?? detail.ThemeName ?? theme.name,
        productType: detail.category?.categoryName ?? theme.productType,
        description: detail.description ?? theme.description,
        fieldCount: fields.length,
        createdAt: (detail.createdDate ?? detail.CreatedDate ?? theme.createdAt).toString().split("T")[0] || "",
        fields,
        categoryID: detail.category?.categoryID ?? theme.categoryID,
      })
      setIsModalOpen(true)

      // load available categories FOR EDIT (keep current)
      fetchAvailableCategories(theme.id).catch(() => {})
    } catch (error) {
      console.error(error)
      toast({ title: "Lỗi", description: "Không thể tải chi tiết theme", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddField = () => {
    if (!newField.name.trim()) return

    const field: ThemeField = {
      id: Date.now().toString(),
      name: newField.name.trim(),
      type: newField.type,
      required: newField.required,
      hasDescription: newField.hasDescription,
      description: newField.hasDescription ? newField.description : undefined,
    }

    setFormData((prev) => ({
      ...prev,
      fields: [...prev.fields, field],
    }))

    setNewField({
      name: "",
      type: "text",
      required: false,
      hasDescription: false,
      description: "",
    })
  }

  const handleRemoveField = (fieldId: string) => {
    setFormData((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f.id !== fieldId),
    }))
  }

  const handleSaveTheme = async () => {
    // basic validation
    if (!formData.name.trim() || !formData.categoryID || formData.fields.length === 0) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin và thêm ít nhất một trường",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const payload = {
        themeName: formData.name,
        description: formData.description || null,
        categoryID: formData.categoryID,
        fields: formData.fields.map((f, idx) => ({
          keyName: f.name,
          dataType: toBackendType(f.type), // chuẩn hóa cho BE
          validationRules: f.hasDescription ? f.description : null,
          isRequired: f.required,
          displayOrder: idx + 1,
        })),
      }

      const url = editingTheme
        ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Themes/${editingTheme.id}`
        : `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Themes`

      const res = await fetch(url, {
        method: editingTheme ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => "")
        // thông điệp riêng cho case chọn trùng danh mục
        if (text.includes("Danh mục này đã được gắn với một theme khác")) {
          throw new Error("Danh mục này đã được gắn với một theme khác. Vui lòng chọn danh mục khác.")
        }
        throw new Error(text || "Lưu theme thất bại")
      }

      // success
      toast({ title: "Thành công", description: editingTheme ? "Cập nhật theme thành công" : "Tạo theme mới thành công" })
      setIsModalOpen(false)
      resetForm()
      // reload list (stay on same page)
      fetchThemes()
    } catch (error: any) {
      console.error(error)
      toast({ title: "Lỗi", description: error?.message || "Có lỗi xảy ra, vui lòng thử lại", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteTheme = async (id: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Themes/${id}`, {
        method: "DELETE",
      })

      // đóng dialog ngay
      setDeleteThemeId(null)

      if (!res.ok) {
        const contentType = res.headers.get("content-type") || ""
        let message = ""

        if (contentType.includes("application/json")) {
          const j = await res.json().catch(() => ({} as any))
          message = (j?.error || j?.message || "").toString()
        } else {
          message = (await res.text().catch(() => "")).toString()
        }

        const friendly =
          "Không thể xóa theme vì đang có sản phẩm sử dụng theme thông số này. Vui lòng đổi loại sản phẩm hoặc xóa sản phẩm trước."

        if (
          message.includes("REFERENCE constraint") ||
          message.includes("FK__Product") ||
          message.includes("ProductTypeID") ||
          message.includes("The DELETE statement conflicted")
        ) {
          toast({ title: "Không thể xóa", description: friendly, variant: "destructive" })
          return
        }

        if (message.includes("Không thể xóa theme")) {
          toast({ title: "Không thể xóa", description: message, variant: "destructive" })
          return
        }

        toast({
          title: "Xóa thất bại",
          description: message || `Yêu cầu không thành công (HTTP ${res.status})`,
          variant: "destructive",
        })
        return
      }

      toast({ title: "Thành công", description: "Xóa theme thành công" })
      fetchThemes()
    } catch (err: any) {
      setDeleteThemeId(null)
      toast({
        title: "Lỗi",
        description: err?.message || "Không thể xóa theme.",
        variant: "destructive",
      })
    }
  }

  // small helper for pagination UI (show up to 5 pages centered on current)
  const visiblePages = (() => {
    const max = 5
    const total = totalPages
    const current = currentPage
    if (total <= max) return Array.from({ length: total }, (_, i) => i + 1)
    const half = Math.floor(max / 2)
    let start = Math.max(1, current - half)
    let end = start + max - 1
    if (end > total) {
      end = total
      start = end - max + 1
    }
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  })()

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Quản lý Theme Thông Số Kỹ Thuật</h1>
            <p className="text-sm text-gray-500">Tạo và quản lý các theme cho từng loại sản phẩm</p>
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
            <span>Sản phẩm</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Loại sản phẩm</span>
          </div>

          {/* Header with Icon */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Palette className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Theme Thông Số Kỹ Thuật</h2>
              <p className="text-gray-600">Quản lý template cho các loại sản phẩm</p>
            </div>
          </div>

          {/* Toolbar */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Tìm kiếm theme..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={openCreateModal} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Tạo Theme Mới
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">ID</TableHead>
                      <TableHead className="font-semibold">Tên Theme</TableHead>
                      <TableHead className="font-semibold">Loại sản phẩm áp dụng</TableHead>
                      <TableHead className="font-semibold">Số trường</TableHead>
                      <TableHead className="font-semibold">Ngày tạo</TableHead>
                      <TableHead className="font-semibold">Mô tả</TableHead>
                      <TableHead className="font-semibold text-center">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {themes.map((theme) => (
                      <TableRow key={theme.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">#{theme.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">{theme.name}</div>
                            {theme.description && <div className="text-sm text-gray-500 mt-1">{theme.description}</div>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            {theme.productType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{theme.fieldCount} trường</Badge>
                        </TableCell>
                        <TableCell className="text-gray-600">{theme.createdAt}</TableCell>
                        <TableCell className="text-left pl-2">
                          {theme.description ? (
                            <Badge variant="outline">Có mô tả</Badge>
                          ) : (
                            <Badge variant="outline">Không mô tả</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(theme)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteThemeId(theme.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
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

                      {visiblePages.map((page) => (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => setCurrentPage(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ))}

                      {totalPages > visiblePages[visiblePages.length - 1] && <PaginationEllipsis />}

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

      {/* Create/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-blue-600" />
              {editingTheme ? "Chỉnh sửa Theme" : "Tạo Theme Mới"}
            </DialogTitle>
            <DialogDescription>{editingTheme ? "Cập nhật thông tin theme" : "Tạo theme mới cho loại sản phẩm"}</DialogDescription>
          </DialogHeader>

          <div className="space-y-6 p-4">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="theme-name">
                  Tên theme <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="theme-name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  maxLength={50}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-type">
                  Danh mục sản phẩm <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.categoryID?.toString() || ""}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, categoryID: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục sản phẩm" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.categoryID} value={cat.categoryID.toString()}>
                        {cat.categoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Mô tả ngắn</Label>
              <Textarea
                id="description"
                placeholder="Mô tả ngắn về theme này..."
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <Separator />

            {/* Fields Management */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold">Các trường thông số</h3>
              </div>

              {/* Add New Field */}
              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                    <div className="space-y-2">
                      <Label htmlFor="field-name">Tên trường</Label>
                      <Input
                        id="field-name"
                        placeholder="VD: CPU, RAM..."
                        value={newField.name}
                        onChange={(e) => setNewField((prev) => ({ ...prev, name: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="field-type">Kiểu dữ liệu</Label>
                      <Select
                        value={newField.type}
                        onValueChange={(value: ThemeField["type"]) => setNewField((prev) => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {fieldTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center space-x-2 pb-2">
                      <Checkbox
                        id="field-required"
                        checked={newField.required}
                        onCheckedChange={(checked) => setNewField((prev) => ({ ...prev, required: checked as boolean }))}
                      />
                      <Label htmlFor="field-required">Bắt buộc</Label>
                    </div>

                    <div className="flex items-center space-x-2 pb-2">
                      <Checkbox
                        id="field-description"
                        checked={newField.hasDescription}
                        onCheckedChange={(checked) =>
                          setNewField((prev) => ({ ...prev, hasDescription: checked as boolean, description: checked ? "" : "" }))
                        }
                      />
                      <Label htmlFor="field-description">Có mô tả</Label>
                    </div>

                    {newField.hasDescription && (
                      <div className="space-y-2 md:col-span-4">
                        <Label htmlFor="field-description-text">Mô tả cho {newField.name || "trường"}</Label>
                        <Input
                          id="field-description-text"
                          placeholder={`VD: ${newField.name} summary...`}
                          value={newField.description}
                          onChange={(e) => setNewField((prev) => ({ ...prev, description: e.target.value }))}
                        />
                      </div>
                    )}

                    <div className="md:col-span-4">
                      <Button onClick={handleAddField} disabled={!newField.name.trim()} className="bg-green-600 hover:bg-green-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Thêm
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Fields Table */}
              {formData.fields.length > 0 ? (
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="w-12"></TableHead>
                          <TableHead>Tên trường</TableHead>
                          <TableHead>Kiểu dữ liệu</TableHead>
                          <TableHead>Bắt buộc?</TableHead>
                          <TableHead>Mô tả</TableHead>
                          <TableHead className="text-center">Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {formData.fields.map((field) => (
                          <TableRow key={field.id}>
                            <TableCell>
                              <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                            </TableCell>
                            <TableCell className="font-medium">{field.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{fieldTypes.find((t) => t.value === field.type)?.label}</Badge>
                            </TableCell>
                            <TableCell>
                              {field.required ? (
                                <Badge className="bg-green-100 text-green-800">✓ Bắt buộc</Badge>
                              ) : (
                                <Badge variant="outline">Tùy chọn</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {field.hasDescription ? (
                                <Badge className="bg-blue-100 text-blue-800">✓ Có mô tả</Badge>
                              ) : (
                                <Badge variant="outline">Không mô tả</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRemoveField(field.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Settings className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>Chưa có trường nào được thêm</p>
                  <p className="text-sm">Vui lòng thêm ít nhất một trường thông số</p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)} disabled={isLoading}>
              <X className="w-4 h-4 mr-2" />
              Hủy
            </Button>
            <Button
              onClick={handleSaveTheme}
              disabled={isLoading || !formData.name.trim() || !formData.categoryID || formData.fields.length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  </svg>
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Lưu Theme
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteThemeId}
        onOpenChange={(open) => {
          if (!open) setDeleteThemeId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa theme</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa theme này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteThemeId) {
                  handleDeleteTheme(deleteThemeId)
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
