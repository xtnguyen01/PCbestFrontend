"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { Building2, Plus, Search, MoreHorizontal, Edit, Trash2, Mail, Star, Package, DollarSign } from "lucide-react"

/* ================= Types ================= */
// UI-facing type (kept from your original component)
interface SupplierUI {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  address: string
  category: string
  rating: number
  totalOrders: number
  totalValue: string
  status: "active" | "inactive"
  lastOrder: string
}

// API model mapping the backend (C#) entity proposal
// public class Supplier { SupplierID, SupplierName, ContactPerson, Email, PhoneNumber, Address, Category, Status(bool), CreatedAt }
interface SupplierApi {
  supplierID: number
  supplierName: string
  contactPerson?: string | null
  email?: string | null
  phoneNumber?: string | null
  address?: string | null
  category?: string | null
  status: boolean
  createdAt?: string | null
}

interface CategoryDto {
  categoryID: number
  categoryName: string
  parentCategoryID?: number | null
}

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""

function mapApiToUI(x: SupplierApi): SupplierUI {
  return {
    id: String(x.supplierID),
    name: x.supplierName ?? "",
    contactPerson: x.contactPerson ?? "",
    email: x.email ?? "",
    phone: x.phoneNumber ?? "",
    address: x.address ?? "",
    category: x.category ?? "CPU",
    // fields below are not provided by backend yet — keep display-friendly defaults
    rating: 0,
    totalOrders: 0,
    totalValue: "0 ₫",
    status: x.status ? "active" : "inactive",
    lastOrder: "",
  }
}

function mapUIToApiPayload(x: Partial<SupplierUI>) {
  return {
    supplierName: x.name ?? "",
    contactPerson: x.contactPerson ?? null,
    email: x.email ?? null,
    phoneNumber: x.phone ?? null,
    address: x.address ?? null,
    category: x.category ?? null,
    status: (x as SupplierUI)?.status ? (x as SupplierUI).status === "active" : true,
  }
}

export function SuppliersManagementContent() {
  const [suppliers, setSuppliers] = useState<SupplierUI[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<SupplierUI | null>(null)
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const categoryOptions = useMemo(() => categories.map((c) => c.categoryName), [categories])

  /* ============== Load data ============== */
  useEffect(() => {
    // load suppliers
    ;(async () => {
      try {
        const res = await fetch(`${apiBase}/api/Suppliers`, { cache: "no-store" })
        if (!res.ok) throw new Error(await res.text())
        const data = (await res.json()) as SupplierApi[]
        setSuppliers(data.map(mapApiToUI))
      } catch (e: any) {
        console.error(e)
        toast({ title: "Lỗi", description: "Không thể tải danh sách nhà cung cấp", variant: "destructive" })
      }
    })()

    // load categories (re-use endpoint bạn đã có)
    ;(async () => {
      try {
        const res = await fetch(`${apiBase}/api/Themes/Categories`)
        if (!res.ok) return // không chặn UI
        const data = (await res.json()) as CategoryDto[]
        setCategories(data)
      } catch {}
    })()
  }, [])

  const refreshSuppliers = async () => {
    try {
      const res = await fetch(`${apiBase}/api/Suppliers`, { cache: "no-store" })
      if (!res.ok) throw new Error(await res.text())
      const data = (await res.json()) as SupplierApi[]
      setSuppliers(data.map(mapApiToUI))
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: "Không thể làm mới danh sách", variant: "destructive" })
    }
  }

  /* ============== Filters ============== */
  const filteredSuppliers = suppliers.filter((supplier) => {
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch =
      !q ||
      supplier.name.toLowerCase().includes(q) ||
      supplier.contactPerson.toLowerCase().includes(q) ||
      supplier.email.toLowerCase().includes(q)

    const matchesCategory = categoryFilter === "all" || supplier.category === categoryFilter
    const matchesStatus = statusFilter === "all" || supplier.status === (statusFilter as any)
    return matchesSearch && matchesCategory && matchesStatus
  })

  /* ============== CRUD handlers (call API) ============== */
  const handleAddSupplier = async (supplierData: Partial<SupplierUI>) => {
    try {
      const payload = mapUIToApiPayload(supplierData)
      const res = await fetch(`${apiBase}/api/Suppliers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(await res.text())

      toast({ title: "Thành công", description: "Đã thêm nhà cung cấp mới" })
      setIsAddDialogOpen(false)
      await refreshSuppliers()
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message || "Không thể tạo nhà cung cấp", variant: "destructive" })
    }
  }

  const handleEditSupplier = async (supplierData: Partial<SupplierUI>) => {
    if (!editingSupplier) return
    try {
      const payload = mapUIToApiPayload({ ...editingSupplier, ...supplierData })
      const res = await fetch(`${apiBase}/api/Suppliers/${editingSupplier.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          supplierID: Number(editingSupplier.id), // ensure backend can validate id match if needed
        }),
      })
      if (!res.ok) throw new Error(await res.text())
      toast({ title: "Thành công", description: "Đã cập nhật thông tin nhà cung cấp" })
      setEditingSupplier(null)
      await refreshSuppliers()
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message || "Không thể cập nhật", variant: "destructive" })
    }
  }

  const handleDeleteSupplier = async (supplierId: string) => {
    try {
      const res = await fetch(`${apiBase}/api/Suppliers/${supplierId}`, { method: "DELETE" })
      if (!res.ok) throw new Error(await res.text())
      toast({ title: "Thành công", description: "Đã xóa nhà cung cấp" })
      await refreshSuppliers()
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message || "Không thể xóa nhà cung cấp", variant: "destructive" })
    }
  }

  const handleToggleStatus = async (supplierId: string) => {
    const cur = suppliers.find((s) => s.id === supplierId)
    if (!cur) return
    try {
      const next = { ...cur, status: cur.status === "active" ? "inactive" : "active" }
      const payload = mapUIToApiPayload(next)
      const res = await fetch(`${apiBase}/api/Suppliers/${supplierId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, supplierID: Number(supplierId) }),
      })
      if (!res.ok) throw new Error(await res.text())
      toast({ title: "Thành công", description: "Đã cập nhật trạng thái nhà cung cấp" })
      await refreshSuppliers()
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message || "Không thể cập nhật trạng thái", variant: "destructive" })
    }
  }

  /* ============== UI helpers ============== */
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
    ))
  }

  const getStatusBadge = (status: string) => {
    return status === "active" ? (
      <Badge className="bg-green-100 text-green-800">Hoạt động</Badge>
    ) : (
      <Badge variant="secondary">Không hoạt động</Badge>
    )
  }

  /* ============== Render ============== */
  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý nhà cung cấp</h1>
            <p className="text-sm text-gray-500">Quản lý thông tin và quan hệ với các nhà cung cấp</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Thêm nhà cung cấp
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Thêm nhà cung cấp mới</DialogTitle>
                <DialogDescription>Nhập thông tin chi tiết của nhà cung cấp</DialogDescription>
              </DialogHeader>
              <SupplierForm categoryOptions={categoryOptions} onSubmit={handleAddSupplier} />
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 overflow-auto p-6 bg-gray-50">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tổng nhà cung cấp</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{suppliers.length}</div>
                <p className="text-xs text-muted-foreground">{suppliers.filter((s) => s.status === "active").length} đang hoạt động</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{suppliers.reduce((sum, s) => sum + s.totalOrders, 0)}</div>
                <p className="text-xs text-muted-foreground">Từ tất cả nhà cung cấp</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tổng giá trị</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{new Intl.NumberFormat("vi-VN").format(
                  suppliers.reduce((sum, s) => sum + 0, 0)
                )} ₫</div>
                <p className="text-xs text-muted-foreground">Tổng giá trị mua hàng</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Đánh giá trung bình</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(suppliers.length ? (suppliers.reduce((s, x) => s + x.rating, 0) / suppliers.length) : 0).toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">Từ {suppliers.filter((s) => s.rating > 0).length} nhà cung cấp</p>
              </CardContent>
            </Card>
          </div>

          {/* Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Danh sách nhà cung cấp</CardTitle>
                  <CardDescription>Quản lý thông tin các nhà cung cấp và đối tác</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Tìm kiếm theo tên, người liên hệ hoặc email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Tất cả danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả danh mục</SelectItem>
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Tất cả trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="active">Hoạt động</SelectItem>
                    <SelectItem value="inactive">Không hoạt động</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nhà cung cấp</TableHead>
                    <TableHead>Danh mục</TableHead>
                    <TableHead>Đánh giá</TableHead>
                    <TableHead>Đơn hàng</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSuppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{supplier.name}</div>
                          <div className="text-sm text-gray-500">{supplier.contactPerson}</div>
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {supplier.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{supplier.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {renderStars(supplier.rating)}
                          <span className="text-sm text-gray-500 ml-1">({supplier.rating})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{supplier.totalOrders}</div>
                          <div className="text-sm text-gray-500">{supplier.totalValue}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(supplier.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingSupplier(supplier)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleStatus(supplier.id)}>
                              {supplier.status === "active" ? "Vô hiệu hóa" : "Kích hoạt"}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteSupplier(supplier.id)} className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Edit Supplier Dialog */}
      {editingSupplier && (
        <Dialog open={!!editingSupplier} onOpenChange={() => setEditingSupplier(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Chỉnh sửa nhà cung cấp</DialogTitle>
              <DialogDescription>Cập nhật thông tin nhà cung cấp</DialogDescription>
            </DialogHeader>
            <SupplierForm initialData={editingSupplier} categoryOptions={categoryOptions} onSubmit={handleEditSupplier} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

/* ================= Supplier Form ================= */
function SupplierForm({
  initialData,
  onSubmit,
  categoryOptions,
}: {
  initialData?: SupplierUI
  onSubmit: (data: Partial<SupplierUI>) => void
  categoryOptions: string[]
}) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    contactPerson: initialData?.contactPerson || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    address: initialData?.address || "",
    category: initialData?.category || (categoryOptions[0] ?? "CPU"),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Tên nhà cung cấp</Label>
        <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contactPerson">Người liên hệ</Label>
        <Input id="contactPerson" value={formData.contactPerson} onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Số điện thoại</Label>
        <Input id="phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Địa chỉ</Label>
        <Textarea id="address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category">Danh mục</Label>
        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.length === 0 ? (
              <SelectItem value={formData.category}>{formData.category}</SelectItem>
            ) : (
              categoryOptions.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button type="submit">{initialData ? "Cập nhật" : "Thêm nhà cung cấp"}</Button>
      </DialogFooter>
    </form>
  )
}
