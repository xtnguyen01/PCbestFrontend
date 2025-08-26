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
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Warehouse,
  Search,
  Filter,
  Eye,
  Edit,
  AlertTriangle,
  TrendingUp,
  Package,
  BarChart3,
  Home,
  ChevronRight,
  Download,
  FileText,
  MapPin,
  Calendar,
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

// ========================= Helpers & API types =========================
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""

async function safeJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const txt = await res.text().catch(() => "")
    throw new Error(`HTTP ${res.status} ${txt}`)
  }
  const txt = await res.text()
  return (txt ? (JSON.parse(txt) as T) : ([] as unknown as T))
}

/** DTO từ API /api/Inventory */
type InventoryRow = {
  id: string
  productId: number
  productName: string
  category: string
  supplier: string
  currentStock: number
  unitCost: number | null
  totalValue: number
  location: string
  lastUpdated: string
  status: "in_stock" | "low_stock" | "out_of_stock" | "overstock"
  thumbnail?: string | null
}

/** DTO từ API /api/Inventory/{productId} */
type InventoryDetailDto = {
  productId: number
  productName: string
  category: string
  supplier: string
  currentStock: number
  unitCost: number | null
  totalValue: number
  location: string
  lastUpdated: string
  status: "in_stock" | "low_stock" | "out_of_stock" | "overstock"
  movements: Array<{
    id: number
    productId: number
    productName: string
    type: "in" | "out" | "adjustment"
    quantity: number
    reason: string
    location: string
    createdAt: string
    notes: string
  }>
}

/** DTO từ API /api/Inventory/movements */
type MovementRow = {
  id: number
  productId: number
  productName: string
  type: "in" | "out" | "adjustment"
  quantity: number
  reason: string
  location: string
  createdAt: string
  notes: string
  itemCategory?: string
  itemLocation?: string
}

// ========================= UI types (giữ như file cũ) =========================
interface StockMovement {
  id: string
  productId: string | number
  productName: string
  type: "in" | "out" | "adjustment"
  quantity: number
  reason: string
  location: string
  createdAt: string
  notes?: string
}

interface InventoryItem {
  id: string
  productId: number
  productName: string
  sku: string
  category: string
  currentStock: number
  minStock: number
  maxStock: number
  unitCost: number
  totalValue: number
  location: string
  supplier: string
  lastUpdated: string
  status: "in_stock" | "low_stock" | "out_of_stock" | "overstock"
  movements: StockMovement[]
   thumbnail?: string | null     
}

// ========================= Constants =========================
const stockStatuses = [
  { value: "in_stock", label: "Còn hàng", color: "bg-green-100 text-green-800", icon: Package },
  { value: "low_stock", label: "Sắp hết", color: "bg-yellow-100 text-yellow-800", icon: AlertTriangle },
  { value: "out_of_stock", label: "Hết hàng", color: "bg-red-100 text-red-800", icon: AlertTriangle },
  { value: "overstock", label: "Dư thừa", color: "bg-blue-100 text-blue-800", icon: TrendingUp },
]

const movementTypes = [
  { value: "in", label: "Nhập kho", color: "bg-green-100 text-green-800", icon: ArrowUpCircle },
  { value: "out", label: "Xuất kho", color: "bg-red-100 text-red-800", icon: ArrowDownCircle },
  { value: "adjustment", label: "Điều chỉnh", color: "bg-blue-100 text-blue-800", icon: RefreshCw },
]

const locations = [
  "Kho A - Kệ 1",
  "Kho A - Kệ 2",
  "Kho A - Kệ 3",
  "Kho B - Kệ 1",
  "Kho B - Kệ 2",
  "Kho C - Kệ 1",
  "Kho C - Kệ 2",
]

// ========================= Component =========================
export function InventoryManagementContent() {
  // DỮ LIỆU TỪ API
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [allMovementsApi, setAllMovementsApi] = useState<MovementRow[]>([])
  const [loading, setLoading] = useState(false)

  // UI states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isStockModalOpen, setIsStockModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("inventory")
  const [quantityInput, setQuantityInput] = useState("0")
  // Stock adjustment form
  const [stockAdjustment, setStockAdjustment] = useState({
    type: "in" as "in" | "out" | "adjustment",
    quantity: 0,
    reason: "",
    notes: "",
  })

  const [filters, setFilters] = useState({
    status: "all",
    category: "all",
    location: "all",
    supplier: "all",
    stockLevel: "all",
  })

  const [isBulkLocationModalOpen, setIsBulkLocationModalOpen] = useState(false)
  const [bulkLocationValue, setBulkLocationValue] = useState("")

  // ========================= Fetch: Inventory list =========================
  useEffect(() => {
    ;(async () => {
      setLoading(true)
      try {
        const res = await fetch(`${apiBase}/api/Inventory`, { cache: "no-store" })
        const rows = await safeJson<InventoryRow[]>(res)

        const mapped: InventoryItem[] = rows.map((r) => ({
          id: String(r.id ?? r.productId),
          productId: r.productId,
          productName: r.productName,
          sku: "", // API chưa có
          category: r.category,
          currentStock: r.currentStock,
          minStock: 5, // đồng bộ ngưỡng mặc định với BE
          maxStock: 100,
          unitCost: Number(r.unitCost ?? 0),
          totalValue: Number(r.totalValue ?? 0),
          location: r.location ?? "",
          supplier: r.supplier ?? "",
          lastUpdated: r.lastUpdated,
          status: r.status,
          movements: [],
          thumbnail: r.thumbnail ?? null, 
        }))

        setInventoryItems(mapped)
      } catch (e) {
        console.error(e)
        setInventoryItems([])
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  // ========================= Fetch: Movements (all) when tab opens =========================
  useEffect(() => {
    if (activeTab !== "movements") return
    ;(async () => {
      try {
        const res = await fetch(`${apiBase}/api/Inventory/movements?take=300`, { cache: "no-store" })
        const rows = await safeJson<MovementRow[]>(res)
        setAllMovementsApi(rows)
      } catch (e) {
        console.error(e)
        setAllMovementsApi([])
      }
    })()
  }, [activeTab])

  // ========================= Derived & helpers =========================
  const itemsPerPage = 10

  const filteredItems = useMemo(() => {
    const st = searchTerm.trim().toLowerCase()
    return inventoryItems.filter((item) => {
      const matchesSearch =
        item.productName.toLowerCase().includes(st) ||
        item.sku.toLowerCase().includes(st) ||
        item.category.toLowerCase().includes(st)

      const matchesStatus = filters.status === "all" || item.status === filters.status
      const matchesCategory = filters.category === "all" || item.category === filters.category
      const matchesLocation = filters.location === "all" || item.location === filters.location

      return matchesSearch && matchesStatus && matchesCategory && matchesLocation
    })
  }, [inventoryItems, searchTerm, filters])

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage)

  // Movements from API + join with cached inventory meta
  const movementsWithMeta = useMemo(() => {
    return allMovementsApi
      .map((m) => {
        const p = inventoryItems.find((i) => i.productId === m.productId)
        return {
          ...m,
          itemCategory: p?.category ?? "",
          itemLocation: p?.location ?? "",
        }
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [allMovementsApi, inventoryItems])

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price)

const getStatusBadge = (status: InventoryItem["status"]) => {
  const statusConfig = stockStatuses.find((s) => s.value === status)
  if (!statusConfig) return null
  const Icon = statusConfig.icon
  return (
    <Badge
      className={`${statusConfig.color} whitespace-nowrap px-2 py-1 flex items-center justify-center gap-1`}
    >
      <Icon className="w-3 h-3" />
      {statusConfig.label}
    </Badge>
  )
}


  const getMovementTypeBadge = (type: StockMovement["type"]) => {
    const typeConfig = movementTypes.find((t) => t.value === type)
    if (!typeConfig) return null
    const Icon = typeConfig.icon
    return (
      <Badge className={`${typeConfig.color} whitespace-nowrap px-2 py-1 flex items-center justify-center gap-1`}>
        <Icon className="w-3 h-3" />
        {typeConfig.label}
      </Badge>
    )
  }

  // ========================= Handlers =========================
  const handleSelectAll = (checked: boolean | "indeterminate") => {
    const isChecked = checked === true
    if (isChecked) setSelectedItems(paginatedItems.map((i) => i.id))
    else setSelectedItems([])
  }

  const handleSelectItem = (itemId: string, checked: boolean) => {
    if (checked) setSelectedItems((s) => Array.from(new Set([...s, itemId])))
    else setSelectedItems((s) => s.filter((id) => id !== itemId))
  }

  const handleViewItem = async (item: InventoryItem) => {
    setSelectedItem(null)
    setIsDetailModalOpen(true)
    try {
      const res = await fetch(`${apiBase}/api/Inventory/${item.productId}`, { cache: "no-store" })
      const d = await safeJson<InventoryDetailDto>(res)

      const updated: InventoryItem = {
        ...item,
        productName: d.productName,
        category: d.category,
        supplier: d.supplier,
        currentStock: d.currentStock,
        unitCost: Number(d.unitCost ?? 0),
        totalValue: Number(d.totalValue ?? 0),
        location: d.location ?? "",
        lastUpdated: d.lastUpdated,
        status: d.status,
        movements: d.movements.map((m) => ({
          id: String(m.id),
          productId: m.productId,
          productName: m.productName,
          type: m.type,
          quantity: m.quantity,
          reason: m.reason,
          location: m.location,
          createdAt: m.createdAt,
          notes: m.notes,
        })),
      }

      setSelectedItem(updated)
      // sync ngoài bảng (không đè movements ở list cho nhẹ)
      setInventoryItems((prev) =>
        prev.map((p) => (p.id === item.id ? { ...updated, movements: p.movements } : p))
      )
    } catch (e) {
      console.error(e)
    }
  }

  const handleStockAdjustment = (item: InventoryItem) => {
  setSelectedItem(item)
  setStockAdjustment({
    type: "in",
    quantity: 0,
    reason: "",
    notes: "",
  })
  setQuantityInput("0")   // reset input về 0 khi mở
  setIsStockModalOpen(true)
}

  const handleBulkLocationAssignment = async () => {
    if (!bulkLocationValue || selectedItems.length === 0) {
      toast({ title: "Lỗi", description: "Vui lòng chọn vị trí và ít nhất một sản phẩm", variant: "destructive" })
      return
    }

    try {
      // Gọi API từng sản phẩm (có thể tối ưu sau)
      await Promise.all(
        selectedItems.map(async (id) => {
          const productId = inventoryItems.find((x) => x.id === id)?.productId
          if (!productId) return
          const res = await fetch(`${apiBase}/api/Inventory/location/${productId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bulkLocationValue),
          })
          await safeJson(res)
        })
      )

      setInventoryItems((prev) =>
        prev.map((item) =>
          selectedItems.includes(item.id)
            ? { ...item, location: bulkLocationValue, lastUpdated: new Date().toISOString().split("T")[0] }
            : item
        )
      )

      toast({ title: "Thành công", description: `Đã cập nhật vị trí cho ${selectedItems.length} sản phẩm` })
      setIsBulkLocationModalOpen(false)
      setBulkLocationValue("")
      setSelectedItems([])
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message ?? "Cập nhật vị trí thất bại", variant: "destructive" })
    }
  }

  const handleUpdateLocation = async (item: InventoryItem, newLocation: string) => {
    try {
      const res = await fetch(`${apiBase}/api/Inventory/location/${item.productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLocation),
      })
      const data = await safeJson<{ message: string; productId: number; location: string }>(res)

      setInventoryItems((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? { ...i, location: data.location, lastUpdated: new Date().toISOString().split("T")[0] }
            : i
        )
      )

      if (selectedItem?.id === item.id) {
        setSelectedItem((si) =>
          si ? { ...si, location: data.location, lastUpdated: new Date().toISOString().split("T")[0] } : si
        )
      }

      toast({ title: "Thành công", description: "Đã cập nhật vị trí sản phẩm" })
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message ?? "Cập nhật vị trí thất bại", variant: "destructive" })
    }
  }

  const handleSaveStockAdjustment = async () => {
    if (!selectedItem || stockAdjustment.quantity <= 0 || !stockAdjustment.type) {
      toast({ title: "Lỗi", description: "Vui lòng nhập số lượng và loại giao dịch hợp lệ", variant: "destructive" })
      return
    }

    try {
      const payload = {
        productID: selectedItem.productId,
        type: stockAdjustment.type, // "in" | "out" | "adjustment"
        quantity: stockAdjustment.quantity,
        reason: stockAdjustment.reason,
        location: selectedItem.location,
        notes: stockAdjustment.notes,
      }

      const res = await fetch(`${apiBase}/api/Inventory/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await safeJson<{
        productId: number
        currentStock: number
        unitCost: number | null
        totalValue: number
        status: InventoryItem["status"]
        lastUpdated: string
        location: string
        movement: {
          id: number
          productId: number
          productName: string
          type: "in" | "out" | "adjustment"
          quantity: number
          reason: string
          location: string
          createdAt: string
          notes: string
        }
      }>(res)

      setInventoryItems((prev) =>
        prev.map((i) =>
          i.productId === data.productId
            ? {
                ...i,
                currentStock: data.currentStock,
                unitCost: Number(data.unitCost ?? i.unitCost),
                totalValue: Number(data.totalValue ?? i.totalValue),
                status: data.status,
                lastUpdated: data.lastUpdated,
                location: data.location ?? i.location,
                movements: [
                  {
                    id: String(data.movement.id),
                    productId: data.movement.productId,
                    productName: data.movement.productName,
                    type: data.movement.type,
                    quantity: data.movement.quantity,
                    reason: data.movement.reason,
                    location: data.movement.location,
                    createdAt: data.movement.createdAt,
                    notes: data.movement.notes,
                  },
                  ...i.movements,
                ],
              }
            : i
        )
      )

      setSelectedItem((si) =>
        si && si.productId === data.productId
          ? {
              ...si,
              currentStock: data.currentStock,
              unitCost: Number(data.unitCost ?? si.unitCost),
              totalValue: Number(data.totalValue ?? si.totalValue),
              status: data.status,
              lastUpdated: data.lastUpdated,
              location: data.location ?? si.location,
              movements: [
                {
                  id: String(data.movement.id),
                  productId: data.movement.productId,
                  productName: data.movement.productName,
                  type: data.movement.type,
                  quantity: data.movement.quantity,
                  reason: data.movement.reason,
                  location: data.movement.location,
                  createdAt: data.movement.createdAt,
                  notes: data.movement.notes,
                },
                ...(si.movements ?? []),
              ],
            }
          : si
      )

      setIsStockModalOpen(false)
      toast({
        title: "Thành công",
        description:
          `${stockAdjustment.type === "in" ? "Nhập" : stockAdjustment.type === "out" ? "Xuất" : "Điều chỉnh"} kho thành công`,
      })
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message ?? "Điều chỉnh kho thất bại", variant: "destructive" })
    }
  }

  // ========================= Analytics =========================
  const analytics = useMemo(() => ({
    totalItems: inventoryItems.length,
    totalValue: inventoryItems.reduce((sum, item) => sum + item.totalValue, 0),
    inStockItems: inventoryItems.filter((item) => item.status === "in_stock").length,
    lowStockItems: inventoryItems.filter((item) => item.status === "low_stock").length,
    outOfStockItems: inventoryItems.filter((item) => item.status === "out_of_stock").length,
    overstockItems: inventoryItems.filter((item) => item.status === "overstock").length,
    totalStock: inventoryItems.reduce((sum, item) => sum + item.currentStock, 0),
  }), [inventoryItems])

  const topValueItems = useMemo(
    () => [...inventoryItems].sort((a, b) => b.totalValue - a.totalValue).slice(0, 5),
    [inventoryItems]
  )

  const criticalItems = useMemo(
    () =>
      inventoryItems
        .filter((item) => item.status === "low_stock" || item.status === "out_of_stock")
        .sort((a, b) => (a.minStock ? a.currentStock / a.minStock : 0) - (b.minStock ? b.currentStock / b.minStock : 0))
        .slice(0, 5),
    [inventoryItems]
  )

  // ========================= Render =========================
  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold">Quản lý kho hàng</h1>
              {selectedItems.length > 0 && (
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg">
                  <span className="text-sm text-blue-700">Đã chọn {selectedItems.length} sản phẩm</span>
                  <Button size="sm" onClick={() => setIsBulkLocationModalOpen(true)} className="h-7">
                    <MapPin className="w-3 h-3 mr-1" />
                    Gán vị trí
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setSelectedItems([])} className="h-7">
                    Bỏ chọn
                  </Button>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500">Theo dõi tồn kho và xuất nhập kho</p>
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
            <span className="text-gray-900 font-medium">Kho hàng</span>
          </div>

          {/* Analytics Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng sản phẩm</p>
                  <p className="text-2xl font-bold">{analytics.totalItems}</p>
                  <p className="text-xs text-green-600">Còn hàng: {analytics.inStockItems}</p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Giá trị tồn kho</p>
                  <p className="text-xl font-bold text-green-600">{formatPrice(analytics.totalValue)}</p>
                  <p className="text-xs text-gray-500">Tổng {analytics.totalStock} sản phẩm</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Cảnh báo</p>
                  <p className="text-2xl font-bold text-red-600">
                    {analytics.lowStockItems + analytics.outOfStockItems}
                  </p>
                  <p className="text-xs text-red-600">
                    Sắp hết: {analytics.lowStockItems} | Hết: {analytics.outOfStockItems}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </Card>
          </div>

          {/* Quick Insights */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold">Sản phẩm Giá trị cao</h3>
              </div>
              <div className="space-y-2">
                {topValueItems.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">Chưa có dữ liệu</div>
                ) : (
                  topValueItems.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                          {index + 1}
                        </Badge>
                        <div>
                          <div className="font-medium text-sm">{item.productName}</div>
                          <div className="text-xs text-gray-500">{item.currentStock} sản phẩm</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600 text-sm">{formatPrice(item.totalValue)}</div>
                        {getStatusBadge(item.status)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h3 className="font-semibold">Cần bổ sung Kho</h3>
              </div>
              <div className="space-y-2">
                {criticalItems.length > 0 ? (
                  criticalItems.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between p-2 bg-red-50 rounded">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                          {index + 1}
                        </Badge>
                        <div>
                          <div className="font-medium text-sm">{item.productName}</div>
                          <div className="text-xs text-gray-500">Tối thiểu: {item.minStock}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-red-600 text-sm">{item.currentStock} còn lại</div>
                        {getStatusBadge(item.status)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <Package className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">Chưa có cảnh báo</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Stock Status Overview */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold">Tình trạng Tồn kho</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <Package className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">{analytics.inStockItems}</div>
                <div className="text-sm text-gray-600">Còn hàng</div>
                <Progress value={(analytics.totalItems ? (analytics.inStockItems / analytics.totalItems) * 100 : 0)} className="mt-2 h-2" />
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-yellow-600">{analytics.lowStockItems}</div>
                <div className="text-sm text-gray-600">Sắp hết</div>
                <Progress value={(analytics.totalItems ? (analytics.lowStockItems / analytics.totalItems) * 100 : 0)} className="mt-2 h-2" />
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-red-600">{analytics.outOfStockItems}</div>
                <div className="text-sm text-gray-600">Hết hàng</div>
                <Progress value={(analytics.totalItems ? (analytics.outOfStockItems / analytics.totalItems) * 100 : 0)} className="mt-2 h-2" />
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">{analytics.overstockItems}</div>
                <div className="text-sm text-gray-600">Dư thừa</div>
                <Progress value={(analytics.totalItems ? (analytics.overstockItems / analytics.totalItems) * 100 : 0)} className="mt-2 h-2" />
              </div>
            </div>
          </Card>

          {/* Main Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="inventory">Tồn kho ({analytics.totalItems})</TabsTrigger>
              <TabsTrigger value="movements">Xuất nhập kho ({movementsWithMeta.length})</TabsTrigger>
            </TabsList>

            {/* Inventory Tab */}
            <TabsContent value="inventory" className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Warehouse className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Quản lý Tồn kho</h2>
                    <p className="text-sm text-gray-600">Theo dõi và điều chỉnh số lượng tồn kho</p>
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="flex flex-col sm:flex-row gap-3 flex-1">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="🔍 Tìm kiếm sản phẩm"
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
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Xuất Excel
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="w-4 h-4 mr-2" />
                        Báo cáo
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="w-12">
                            <Checkbox
                              checked={paginatedItems.length > 0 && selectedItems.length === paginatedItems.length}
                              onCheckedChange={handleSelectAll}
                            />
                          </TableHead>
                          <TableHead className="font-semibold">Sản phẩm</TableHead>
                          <TableHead className="font-semibold text-center">Tồn kho</TableHead>
                          <TableHead className="font-semibold text-center">Trạng thái</TableHead>
                          <TableHead className="font-semibold">Vị trí</TableHead>
                          <TableHead className="font-semibold text-right">Giá trị</TableHead>
                          <TableHead className="font-semibold">Cập nhật</TableHead>
                          <TableHead className="font-semibold text-center">Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                              Đang tải dữ liệu...
                            </TableCell>
                          </TableRow>
                        ) : paginatedItems.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                              Chưa có dữ liệu
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedItems.map((item) => (
                            <TableRow key={item.id} className="hover:bg-gray-50">
                              <TableCell>
                                <Checkbox
                                  checked={selectedItems.includes(item.id)}
                                  onCheckedChange={(checked) => handleSelectItem(item.id, checked === true)}
                                />
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-3">
                                  {item.thumbnail ? (
                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 border">
                                      {/* nếu bạn dùng Next.js Image thì thay <img> bằng <Image fill ... /> */}
                                      <img
                                        src={item.thumbnail}
                                        alt={item.productName}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                      />
                                    </div>
                                  ) : (
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                      <Package className="w-5 h-5 text-blue-600" />
                                    </div>
                                  )}

                                  <div>
                                    <div className="font-medium text-gray-900">{item.productName}</div>
                                    <div className="text-xs text-gray-500">{item.category}</div>
                                  </div>
                                </div>
                              </TableCell>

                              <TableCell className="text-center">
                                <div className="font-bold text-lg">{item.currentStock}</div>
                                <div className="text-xs text-gray-500">
                                  Min: {item.minStock} | Max: {item.maxStock}
                                </div>
                                <Progress value={item.maxStock ? (item.currentStock / item.maxStock) * 100 : 0} className="mt-1 h-1" />
                              </TableCell>
                              <TableCell className="text-center">{getStatusBadge(item.status)}</TableCell>
                              <TableCell>
                                <Select value={item.location} onValueChange={(value) => handleUpdateLocation(item, value)}>
                                  <SelectTrigger className="w-40 h-8 text-xs">
                                    <div className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-gray-400" />
                                      <SelectValue placeholder="Chọn vị trí" />
                                    </div>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {locations.map((location) => (
                                      <SelectItem key={location} value={location}>
                                        {location}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="font-bold text-green-600">{formatPrice(item.totalValue)}</div>
                                <div className="text-xs text-gray-500">{formatPrice(item.unitCost)}/sp</div>
                              </TableCell>
                              <TableCell className="text-sm">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-gray-400" />
                                  <span>{item.lastUpdated}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center justify-center gap-1">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewItem(item)}
                                    className="h-8 w-8 p-0"
                                    title="Xem chi tiết"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleStockAdjustment(item)}
                                    className="h-8 w-8 p-0 bg-transparent"
                                    title="Điều chỉnh kho"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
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
                              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                              className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Movements Tab */}
            <TabsContent value="movements" className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <RefreshCw className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Lịch sử Xuất nhập kho</h2>
                    <p className="text-sm text-gray-600">Theo dõi tất cả giao dịch kho hàng</p>
                  </div>
                </div>
              </div>

              {/* Movements Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="font-semibold">Ngày</TableHead>
                          <TableHead className="font-semibold">Sản phẩm</TableHead>
                          <TableHead className="font-semibold text-center">Loại</TableHead>
                          <TableHead className="font-semibold text-center">Số lượng</TableHead>
                          <TableHead className="font-semibold">Lý do</TableHead>
                          <TableHead className="font-semibold">Vị trí</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {movementsWithMeta.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                              Chưa có giao dịch nào
                            </TableCell>
                          </TableRow>
                        ) : (
                          movementsWithMeta.slice(0, 200).map((movement) => (
                            <TableRow key={movement.id} className="hover:bg-gray-50">
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-gray-400" />
                                  <span className="text-sm">{movement.createdAt}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium text-sm">{movement.productName}</div>
                                  <div className="text-xs text-gray-500">{movement.itemCategory}</div>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">{getMovementTypeBadge(movement.type)}</TableCell>
                              <TableCell className="text-center">
                                <span
                                  className={`font-bold ${
                                    movement.type === "in"
                                      ? "text-green-600"
                                      : movement.type === "out"
                                      ? "text-red-600"
                                      : "text-blue-600"
                                  }`}
                                >
                                  {movement.type === "out" ? "-" : movement.type === "in" ? "+" : "→"}
                                  {movement.quantity}
                                </span>
                              </TableCell>
                              <TableCell className="text-sm">{movement.reason}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1 text-sm">
                                  <MapPin className="w-3 h-3 text-gray-400" />
                                  <span>{movement.location}</span>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Item Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Chi tiết Tồn kho - {selectedItem?.productName}
            </DialogTitle>
            <DialogDescription>Thông tin chi tiết và lịch sử xuất nhập kho</DialogDescription>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6">
              {/* Item Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-blue-50 border mx-auto mb-3 flex items-center justify-center">
                      {selectedItem.thumbnail ? (
                        <img
                          src={selectedItem.thumbnail}
                          alt={selectedItem.productName}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <Package className="w-10 h-10 text-blue-600" />
                      )}
                    </div>
                    <h3 className="font-semibold text-lg">{selectedItem.productName}</h3>
                    {getStatusBadge(selectedItem.status)}
                  </div>
                </Card>


                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Thông tin Kho</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Tồn kho hiện tại:</span>
                      <span className="font-bold text-blue-600">{selectedItem.currentStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tối thiểu:</span>
                      <span>{selectedItem.minStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tối đa:</span>
                      <span>{selectedItem.maxStock}</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-semibold mb-3">Giá trị</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Giá vốn/sp:</span>
                      <span className="font-medium">{formatPrice(selectedItem.unitCost)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tổng giá trị:</span>
                      <span className="font-bold text-green-600">{formatPrice(selectedItem.totalValue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Vị trí:</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {selectedItem.location}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Nhà cung cấp:</span>
                      <span>{selectedItem.supplier}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Stock Level Progress */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3">Mức tồn kho</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Hiện tại: {selectedItem.currentStock}</span>
                    <span>Tối đa: {selectedItem.maxStock}</span>
                  </div>
                  <Progress value={selectedItem.maxStock ? (selectedItem.currentStock / selectedItem.maxStock) * 100 : 0} className="h-3" />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Tối thiểu: {selectedItem.minStock}</span>
                    <span>{selectedItem.maxStock ? ((selectedItem.currentStock / selectedItem.maxStock) * 100).toFixed(1) : 0}% đầy</span>
                  </div>
                </div>
              </Card>

              {/* Recent Movements */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3">Lịch sử Xuất nhập gần đây</h4>
                {selectedItem.movements.length > 0 ? (
                  <div className="space-y-2">
                    {selectedItem.movements.slice(0, 10).map((movement) => (
                      <div key={movement.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div className="flex items-center gap-3">
                          {getMovementTypeBadge(movement.type)}
                          <div>
                            <div className="font-medium text-sm">{movement.reason}</div>
                            <div className="text-xs text-gray-500">{movement.createdAt}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div
                            className={`font-bold ${
                              movement.type === "in"
                                ? "text-green-600"
                                : movement.type === "out"
                                ? "text-red-600"
                                : "text-blue-600"
                            }`}
                          >
                            {movement.type === "out" ? "-" : movement.type === "in" ? "+" : "→"}
                            {movement.quantity}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <RefreshCw className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>Chưa có giao dịch nào</p>
                  </div>
                )}
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Đóng
            </Button>
            <Button onClick={() => selectedItem && handleStockAdjustment(selectedItem)}>
              <Edit className="w-4 h-4 mr-2" />
              Điều chỉnh kho
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stock Adjustment Modal */}
      <Dialog open={isStockModalOpen} onOpenChange={setIsStockModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-blue-600" />
              Điều chỉnh Tồn kho {selectedItem ? `- ${selectedItem.productName}` : ""}
            </DialogTitle>
            <DialogDescription>Nhập/Xuất kho hoặc điều chỉnh số lượng tồn kho</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {selectedItem && (
              <Card className="p-4 bg-gray-50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{selectedItem.currentStock}</div>
                    <div className="text-sm text-gray-600">Tồn kho hiện tại</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{selectedItem.minStock}</div>
                    <div className="text-sm text-gray-600">Tối thiểu</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{selectedItem.maxStock}</div>
                    <div className="text-sm text-gray-600">Tối đa</div>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Loại giao dịch <span className="text-red-500">*</span></Label>
                <Select
                  value={stockAdjustment.type}
                  onValueChange={(value: "in" | "out" | "adjustment") =>
                    setStockAdjustment((prev) => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">
                      <div className="flex items-center gap-2">
                        <ArrowUpCircle className="w-4 h-4 text-green-600" />
                        Nhập kho
                      </div>
                    </SelectItem>
                    <SelectItem value="out">
                      <div className="flex items-center gap-2">
                        <ArrowDownCircle className="w-4 h-4 text-red-600" />
                        Xuất kho
                      </div>
                    </SelectItem>
                    <SelectItem value="adjustment">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-blue-600" />
                        Điều chỉnh
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Số lượng <span className="text-red-500">*</span></Label>
                <Input
                id="quantity"
                type="number"
                min="1"
                max="100"    // ✅ giới hạn tối đa 100
                value={quantityInput}
                onChange={(e) => {
                  // bỏ số 0 ở đầu
                  let val = e.target.value.replace(/^0+/, "")
                  if (val === "") {
                    setQuantityInput("")
                    setStockAdjustment((prev) => ({ ...prev, quantity: 0 }))
                  } else {
                    let num = parseInt(val)
                    if (num > 100) num = 100        // ✅ chặn vượt quá 100
                    setQuantityInput(num.toString())
                    setStockAdjustment((prev) => ({ ...prev, quantity: num }))
                  }
                }}
                onBlur={() => {
                  // khi ô trống thì hiện lại 0
                  if (quantityInput === "") {
                    setQuantityInput("0")
                    setStockAdjustment((prev) => ({ ...prev, quantity: 0 }))
                  }
                }}
                placeholder={stockAdjustment.type === "adjustment" ? "Số lượng mới" : "Số lượng thay đổi"}
              />

              </div>
            </div>

            <div className="space-y-2">
              <Label>Lý do <span className="text-red-500">*</span></Label>
              <Input
                value={stockAdjustment.reason}
                onChange={(e) => setStockAdjustment((prev) => ({ ...prev, reason: e.target.value }))}
                placeholder="VD: Nhập hàng, Bán hàng, Kiểm kê..."
              />
            </div>

            <div className="space-y-2">
              <Label>Ghi chú</Label>
              <Textarea
                value={stockAdjustment.notes}
                onChange={(e) => setStockAdjustment((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Ghi chú thêm về giao dịch..."
                rows={3}
              />
            </div>

            {/* Preview */}
            {selectedItem && stockAdjustment.quantity > 0 && (
              <Card className="p-4 bg-blue-50">
                <h4 className="font-medium mb-2">Xem trước kết quả:</h4>
                <div className="text-sm">
                  <div className="flex justify-between">
                    <span>Tồn kho hiện tại:</span>
                    <span className="font-medium">{selectedItem.currentStock}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thay đổi:</span>
                    <span
                      className={`font-medium ${
                        stockAdjustment.type === "in"
                          ? "text-green-600"
                          : stockAdjustment.type === "out"
                          ? "text-red-600"
                          : "text-blue-600"
                      }`}
                    >
                      {stockAdjustment.type === "out" ? "-" : stockAdjustment.type === "in" ? "+" : "→"}
                      {stockAdjustment.quantity}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Tồn kho mới:</span>
                    <span className="text-blue-600">
                      {stockAdjustment.type === "adjustment"
                        ? stockAdjustment.quantity
                        : stockAdjustment.type === "in"
                        ? selectedItem.currentStock + stockAdjustment.quantity
                        : Math.max(0, selectedItem.currentStock - stockAdjustment.quantity)}
                    </span>
                  </div>
                </div>
              </Card>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStockModalOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleSaveStockAdjustment}
              disabled={!stockAdjustment.reason || stockAdjustment.quantity <= 0}
            >
              <Edit className="w-4 h-4 mr-2" />
              Xác nhận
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
              Bộ lọc Kho hàng
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label>Trạng thái tồn kho</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  {stockStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Danh mục</Label>
              <Select
                value={filters.category}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả danh mục" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả danh mục</SelectItem>
                  <SelectItem value="Laptop">Laptop</SelectItem>
                  <SelectItem value="PC Desktop">PC Desktop</SelectItem>
                  <SelectItem value="Phụ kiện">Phụ kiện</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Vị trí kho</Label>
              <Select
                value={filters.location}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, location: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả vị trí" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả vị trí</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() =>
                  setFilters({
                    status: "all",
                    category: "all",
                    location: "all",
                    supplier: "all",
                    stockLevel: "all",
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

      {/* Bulk Location */}
      <Dialog open={isBulkLocationModalOpen} onOpenChange={setIsBulkLocationModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Gán vị trí kho hàng loạt</DialogTitle>
            <DialogDescription>Chọn vị trí kho để gán cho {selectedItems.length} sản phẩm đã chọn</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vị trí kho</Label>
              <Select value={bulkLocationValue} onValueChange={setBulkLocationValue}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn vị trí kho" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((location) => (
                    <SelectItem key={location} value={location}>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {location}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-700">Sản phẩm được chọn: {selectedItems.length}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBulkLocationModalOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleBulkLocationAssignment}>
              <MapPin className="w-4 h-4 mr-2" />
              Gán vị trí
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
