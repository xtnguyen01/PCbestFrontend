"use client"

import { useEffect, useMemo, useRef, useState } from "react"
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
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
import {
  ShoppingCart,
  Plus,
  Upload,
  Download,
  FileText,
  Search,
  Filter,
  Edit,
  Trash2,
  Save,
  X,
  Home,
  ChevronRight,
  ChevronDown,
  Settings,
  Eye,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

/* ====== Types ====== */
type ProductStatus = "active" | "inactive" | "out_of_stock"

interface Product {
  id: string
  name: string
  category: string
  manufacturer: string // supplierName
  quantity: number
  /** Giá hiển thị trong bảng – sẽ đặt là Giá sau giảm khi lưu */
  price: number
  createdAt: string
  status: ProductStatus
  image?: string
  gallery?: string[]
  specifications: Record<string, string | number | boolean>
  priceOriginal?: number
  discountPercentage?: number
  priceAfterDiscount?: number
}

interface ProductType {
  productTypeID: number
  categoryID: number
  categoryName: string
  themeID: number
  themeName?: string
}

interface SpecKey {
  specKeyID: number
  keyName: string
  dataType: "string" | "number" | "boolean" | "image-url" | string
  isRequired: boolean
  displayOrder?: number
  validationRules?: string | null // <-- dùng làm TIÊU ĐỀ cho ô mô tả chi tiết
}

interface ThemeDetailResponse {
  themeID: number
  themeName: string
  description?: string | null
  fields: SpecKey[]
}

interface CategoryDto {
  categoryID: number
  categoryName: string
  parentCategoryID?: number | null
}

interface ExcelPreviewRow {
  id: number | string
  name: string
  [k: string]: string | number | boolean | undefined
}

/** Suppliers DTO từ API */
interface SupplierDto {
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

/** Chi tiết sản phẩm từ API GET /api/Products/{id} */
interface ProductDetailDto {
  productID: number
  productName: string
  productTypeID: number | null
  manufacturer: string
  priceOriginal: number
  discountPercentage: number
  priceAfterDiscount: number
  description?: string | null
  specs: Array<{ specKeyID: number; value: string }>
  images: Array<{
    imageProductID: number
    imageUrl?: string | null
    thumbnailUrl?: string | null
    isPrimary: boolean
    displayOrder: number
  }>
}

/* ====== Helpers ====== */
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""

/** fetch helper */
async function safeJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const txt = await res.text().catch(() => "")
    throw new Error(`HTTP ${res.status} ${txt}`)
  }
  const txt = await res.text()
  return (txt ? (JSON.parse(txt) as T) : ([] as unknown as T))
}

/** VND helpers */
function formatVNDInput(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return ""
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}
function parseVNDInput(formatted: string): number {
  const num = formatted.replace(/\./g, "")
  return num ? Number(num) : 0
}

const isBlobUrl = (u: string) => u.startsWith("blob:")

/* ====== Spec value parsing helpers (#@) ====== */
const SEP = "#@"

/** Tách value lưu trong DB (có thể chứa '#@') thành 2 phần */
function splitCombined(raw: string | null | undefined): { main: string; detail: string } {
  if (!raw) return { main: "", detail: "" }
  const idx = raw.indexOf(SEP)
  if (idx === -1) return { main: raw, detail: "" }
  return { main: raw.slice(0, idx), detail: raw.slice(idx + SEP.length) }
}

function parseByDataType(raw: string, dataType: string): string | number | boolean {
  const dt = (dataType || "string").toLowerCase()
  if (dt === "boolean") {
    const t = raw.trim().toLowerCase()
    return t === "true" || t === "1" || t === "yes"
  }
  if (dt === "number") {
    const n = Number(raw)
    return Number.isFinite(n) ? n : ""
  }
  return raw
}

/** Trả về cặp {specsObj, detailsObj} dựa trên fields và dto specs (đã tách #@) */
function buildSpecsAndDetailsFromDto(
  dtoSpecs: Array<{ specKeyID: number; value: string }>,
  fields: SpecKey[]
): {
  specsObj: Record<string, string | number | boolean>
  detailsObj: Record<string, string>
} {
  const byId = new Map<number, SpecKey>()
  fields.forEach(f => byId.set(f.specKeyID, f))

  const specsObj: Record<string, string | number | boolean> = {}
  const detailsObj: Record<string, string> = {}

  dtoSpecs.forEach(s => {
    const field = byId.get(s.specKeyID)
    if (!field) return
    const { main, detail } = splitCombined(s.value ?? "")
    specsObj[field.keyName] = parseByDataType(main ?? "", field.dataType)
    if (field.validationRules && detail) {
      detailsObj[field.keyName] = detail
    }
  })
  return { specsObj, detailsObj }
}

/* ====== Component ====== */
export function ProductCrudContent() {
  /* ---- server data ---- */
  const [products, setProducts] = useState<Product[]>([])
  const [productTypes, setProductTypes] = useState<ProductType[]>([])
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [specKeys, setSpecKeys] = useState<SpecKey[]>([])

  /** Suppliers */
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([])
  const [suppliersLoading, setSuppliersLoading] = useState(false)

  /* ---- ui state ---- */
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  /* ---- EDIT state ---- */
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState<number | null>(null)

  /* ---- PRICE ---- */
  const [priceText, setPriceText] = useState<string>("")

  /* ---- DISCOUNT ---- */
  const [discountText, setDiscountText] = useState<string>("")
  const [discountPercent, setDiscountPercent] = useState<number>(0)

  /* ---- form state ---- */
  // ⚠️ manufacturer (string) -> supplierId (string)
  const [formData, setFormData] = useState<{
    name: string
    category: string
    supplierId: string
    quantity: number
    price: number
    description: string
    specifications: Record<string, string | number | boolean> // GIÁ TRỊ CHÍNH
    productTypeId: string
  }>({
    name: "",
    category: "",
    supplierId: "",
    quantity: 0,
    price: 0,
    description: "",
    specifications: {},
    productTypeId: "",
  })

  /** Bản đồ lưu "mô tả chi tiết" cho từng KeyName (từ ValidationRules) */
  const [specDetails, setSpecDetails] = useState<Record<string, string>>({})

  // Giá sau giảm (để hiển thị + lưu)
  const discountedPrice = useMemo(() => {
    const p = formData.price || 0
    const d = Math.min(100, Math.max(0, discountPercent || 0))
    const v = Math.floor((p * (100 - d)) / 100)
    return v < 0 ? 0 : v
  }, [formData.price, discountPercent])

  /* ---- Images state ---- */
  const [mainImageFile, setMainImageFile] = useState<File | null>(null)
  const [mainImagePreview, setMainImagePreview] = useState<string>("")
  const [deletePrimary, setDeletePrimary] = useState<boolean>(false)

  const [existingGallery, setExistingGallery] = useState<Array<{ id: number; url: string }>>([])
  const [deletedGalleryIds, setDeletedGalleryIds] = useState<number[]>([])
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([])
  const [newGalleryPreviews, setNewGalleryPreviews] = useState<string[]>([])

  const mainImageInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  /* ---- excel import state ---- */
  const [selectedTheme, setSelectedTheme] = useState("")
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [previewData, setPreviewData] = useState<ExcelPreviewRow[]>([])

  /* ---- filter state ---- */
  const [filters, setFilters] = useState<{
    name: string
    category: string
    manufacturer: string
    priceMin: string
    priceMax: string
    stockStatus: string
    dateFrom: string
    dateTo: string
  }>({
    name: "",
    category: "",
    manufacturer: "",
    priceMin: "",
    priceMax: "",
    stockStatus: "",
    dateFrom: "",
    dateTo: "",
  })

  // form rỗng
  const emptyForm = {
    name: "",
    category: "",
    supplierId: "",
    quantity: 0,
    price: 0,
    description: "",
    specifications: {},
    productTypeId: "",
  } as const

  // reset toàn bộ state cho màn Thêm
  const resetAllFormStatesForAdd = () => {
    setFormData({ ...emptyForm })
    setSpecKeys([]) // chưa hiện thông số cho đến khi chọn loại SP
    setSpecDetails({})
    setSelectedTheme("")
    setPriceText("")
    setDiscountText("")
    setDiscountPercent(0)
    cleanupMainImage()
    cleanupAllGallery()
    setDeletePrimary(false)
  }

  // mở modal Thêm (đảm bảo không lẫn dữ liệu Sửa)
  const openAddModal = () => {
    setEditingProductId(null)
    setIsEditModalOpen(false)
    resetAllFormStatesForAdd()
    setIsAddModalOpen(true)
  }

  /* ====== Load data ====== */
  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch(`${apiBase}/api/ProductTypes`)
        const data = await safeJson<ProductType[]>(res)
        setProductTypes(data)
      } catch (e) {
        console.error(e)
        toast({ title: "Lỗi", description: "Không tải được Product Types", variant: "destructive" })
      }
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch(`${apiBase}/api/Themes/Categories`)
        const data = await safeJson<CategoryDto[]>(res)
        setCategories(data)
      } catch (e) {
        console.error(e)
      }
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch(`${apiBase}/api/Products`)
        const data = await safeJson<any[]>(res)
        setProducts(
          (Array.isArray(data) ? data : []).map((p: any) => ({
            ...p,
            image: p.thumbnail ?? p.thumbnailUrl ?? p.image ?? p.imageUrl ?? "",
            specifications: p.specifications ?? {},
            gallery: Array.isArray(p.gallery) ? p.gallery : [],
          }))
        )
      } catch {
        setProducts([])
      }
    })()
  }, [])

  // Load suppliers
  useEffect(() => {
    ;(async () => {
      setSuppliersLoading(true)
      try {
        const res = await fetch(`${apiBase}/api/Suppliers`, { cache: "no-store" })
        const data = await safeJson<SupplierDto[]>(res)
        setSuppliers(Array.isArray(data) ? data : [])
      } catch (e) {
        console.error(e)
        toast({ title: "Lỗi", description: "Không tải được danh sách nhà cung cấp", variant: "destructive" })
      } finally {
        setSuppliersLoading(false)
      }
    })()
  }, [])

  /* ====== Derived ====== */
  const itemsPerPage = 50

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) return categories.map((c) => c.categoryName)
    const uniq = new Set(productTypes.map((p) => p.categoryName))
    return Array.from(uniq)
  }, [categories, productTypes])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const passSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
      const passCate = !filters.category || filters.category === "all" || product.category === filters.category
      const passMfr =
        !filters.manufacturer || filters.manufacturer === "all" || product.manufacturer === filters.manufacturer
      return passSearch && passCate && passMfr
    })
  }, [products, searchTerm, filters.category, filters.manufacturer])

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage)

  /* ====== Handlers ====== */
  const handleSelectAll = (checked: boolean) => {
    setSelectedProducts(checked ? paginatedProducts.map((p) => p.id) : [])
  }

  const handleSelectProduct = (productId: string, checked: boolean) => {
    setSelectedProducts((prev) => (checked ? [...prev, productId] : prev.filter((id) => id !== productId)))
  }

  const formatPriceCell = (price: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price)

  const getStatusBadge = (status: ProductStatus) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 whitespace-nowrap px-3 py-1">Đang bán</Badge>
      case "inactive":
        return <Badge variant="secondary" className="whitespace-nowrap px-3 py-1">Tạm dừng</Badge>
      case "out_of_stock":
        return <Badge variant="destructive" className="whitespace-nowrap px-3 py-1">Hết hàng</Badge>
      default:
        return <Badge variant="outline" className="whitespace-nowrap px-3 py-1">Không xác định</Badge>
    }
  }

  const handleSelectProductType = async (productTypeId: string) => {
    setFormData((prev) => ({ ...prev, productTypeId }))

    const pt = productTypes.find((p) => p.productTypeID === Number(productTypeId))
    if (!pt) return

    try {
      const res = await fetch(`${apiBase}/api/Themes/${pt.themeID}`)
      const theme = await safeJson<ThemeDetailResponse>(res)
      const fieldsSorted = (theme.fields ?? []).slice().sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      setSpecKeys(fieldsSorted)

      // category hiển thị
      const catNameFromApi = categories.find((c) => c.categoryID === pt.categoryID)?.categoryName

      // Tạo default cho specs & details
      const defaultSpecs: Record<string, string | number | boolean> = {}
      const defaultDetails: Record<string, string> = {}
      for (const f of fieldsSorted) {
        const dt = (f.dataType || "string").toLowerCase()
        defaultSpecs[f.keyName] = dt === "boolean" ? false : ""
        if (f.validationRules && f.validationRules.trim() !== "") {
          defaultDetails[f.keyName] = ""
        }
      }

      setFormData((prev) => ({
        ...prev,
        category: catNameFromApi ?? pt.categoryName,
        specifications: defaultSpecs,
      }))
      setSpecDetails(defaultDetails)
      setSelectedTheme(String(pt.themeID))
    } catch (e) {
      console.error(e)
      toast({ title: "Lỗi", description: "Không tải được thông số kỹ thuật", variant: "destructive" })
    }
  }

  /* ====== ADD ====== */
  const handleAddProduct = async () => {
    if (!formData.name || !formData.category || !formData.supplierId) {
      toast({ title: "Lỗi", description: "Vui lòng điền đầy đủ thông tin bắt buộc", variant: "destructive" })
      return
    }
    if (!formData.productTypeId) {
      toast({ title: "Lỗi", description: "Vui lòng chọn Loại sản phẩm", variant: "destructive" })
      return
    }

    const supplier = suppliers.find((s) => String(s.supplierID) === formData.supplierId)
    const manufacturerName = supplier?.supplierName?.trim() || ""
    if (!manufacturerName) {
      toast({ title: "Lỗi", description: "Nhà cung cấp không hợp lệ", variant: "destructive" })
      return
    }

    setIsLoading(true)
    try {
      const priceOriginal = formData.price
      const discountPercentage = discountPercent || 0
      const priceAfterDiscount = Math.max(0, Math.round((priceOriginal * (100 - discountPercentage)) / 100))

      // Build SpecValuesJson: GHÉP [main]#@[detail] nếu có detail
      const specsArr = specKeys.map((k) => {
        const mainRaw = formData.specifications[k.keyName]
        const main = mainRaw === undefined || mainRaw === null ? "" : String(mainRaw)
        const detail = (specDetails[k.keyName] ?? "").trim()
        const value = detail ? `${main}${SEP}${detail}` : main
        return { specKeyId: k.specKeyID, value }
      })

      const fd = new FormData()
      fd.append("ProductName", formData.name)
      fd.append("ProductTypeID", String(Number(formData.productTypeId) || 0))
      fd.append("Manufacturer", manufacturerName)
      fd.append("PriceOriginal", String(priceOriginal))
      fd.append("DiscountPercentage", String(discountPercentage))
      fd.append("PriceAfterDiscount", String(priceAfterDiscount))
      fd.append("Quantity", "0")
      fd.append("Description", formData.description ?? "")
      fd.append("SpecValuesJson", JSON.stringify(specsArr))

      if (mainImageFile) fd.append("MainImage", mainImageFile)
      newGalleryFiles.forEach((f) => fd.append("GalleryImages", f))

      const createRes = await fetch(`${apiBase}/api/Products`, { method: "POST", body: fd })
      const created = await safeJson<any>(createRes)

      const productID = created?.productID ?? created?.ProductID ?? created?.productId ?? created?.id ?? created?.Id
      if (!productID) throw new Error("Không lấy được ProductID")

      const images = Array.isArray(created?.images) ? created.images : []
      const primaryThumb = images.find((x: any) => x.isPrimary)?.thumbnailUrl ?? ""
      const galleryUrls = images.filter((x: any) => !x.isPrimary && x.imageUrl).map((x: any) => String(x.imageUrl))

      setProducts((prev) => [
        {
          id: String(productID),
          name: formData.name,
          category: formData.category,
          manufacturer: manufacturerName,
          quantity: 0,
          price: priceAfterDiscount,
          createdAt: new Date().toISOString().split("T")[0],
          status: "out_of_stock",
          specifications: formData.specifications,
          image: primaryThumb,
          gallery: galleryUrls,
          priceOriginal,
          discountPercentage,
          priceAfterDiscount,
        },
        ...prev,
      ])

      // Reset
      setIsAddModalOpen(false)
      setFormData({ ...emptyForm })
      setSpecDetails({})
      setPriceText("")
      setDiscountText("")
      setDiscountPercent(0)
      cleanupMainImage()
      cleanupAllGallery()

      toast({ title: "Thành công", description: "Đã thêm sản phẩm (đã lưu kèm mô tả chi tiết thông số)" })
    } catch (err: any) {
      console.error(err)
      toast({ title: "Lỗi", description: err?.message || "Có lỗi xảy ra khi thêm sản phẩm", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  /* ====== EDIT ====== */
  const openEditModal = async (idStr: string) => {
    const id = Number(idStr)
    setEditingProductId(id)
    setIsLoading(true)

    // reset ảnh
    setDeletePrimary(false)
    setMainImageFile(null)
    setMainImagePreview("")
    setExistingGallery([])
    setDeletedGalleryIds([])
    setNewGalleryFiles([])
    setNewGalleryPreviews([])

    try {
      // 1) lấy chi tiết sản phẩm
      const res = await fetch(`${apiBase}/api/Products/${id}`, { cache: "no-store" })
      const d = await safeJson<ProductDetailDto>(res)

      // 2) Nạp fields theo productType và map specs + details từ value '#@'
      if (d.productTypeID) {
        const pt = productTypes.find((p) => p.productTypeID === d.productTypeID)
        if (pt) {
          const themeRes = await fetch(`${apiBase}/api/Themes/${pt.themeID}`)
          const theme = await safeJson<ThemeDetailResponse>(themeRes)
          const fieldsSorted = (theme.fields ?? []).slice().sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
          setSpecKeys(fieldsSorted)

          const catName =
            categories.find((c) => c.categoryID === pt.categoryID)?.categoryName ?? pt.categoryName
          const supplierIdFromName = suppliers.find(
            (s) => s.supplierName?.trim() === (d.manufacturer ?? "").trim()
          )?.supplierID

          // map từ dto -> 2 object
          const { specsObj, detailsObj } = buildSpecsAndDetailsFromDto(d.specs ?? [], fieldsSorted)
          setSpecDetails(detailsObj)

          setFormData({
            name: d.productName,
            category: catName,
            supplierId: supplierIdFromName ? String(supplierIdFromName) : "",
            quantity: 0,
            price: Number(d.priceOriginal) || 0,
            description: d.description ?? "",
            productTypeId: String(d.productTypeID ?? ""),
            specifications: specsObj,
          })

          setPriceText(d.priceOriginal ? new Intl.NumberFormat("vi-VN").format(d.priceOriginal) : "")
          setDiscountText(d.discountPercentage ? String(d.discountPercentage) : "")
          setDiscountPercent(Number(d.discountPercentage) || 0)

          // ảnh
          const primary = d.images.find((x) => x.isPrimary)
          setMainImagePreview(primary?.thumbnailUrl ?? "")
          const galleryOld = d.images
            .filter((x) => !x.isPrimary && x.imageUrl)
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((x) => ({ id: x.imageProductID, url: String(x.imageUrl) }))
          setExistingGallery(galleryOld)
        } else {
          setFormData((prev) => ({
            ...prev,
            name: d.productName,
            description: d.description ?? "",
          }))
          setSpecDetails({})
        }
      } else {
        setFormData((prev) => ({
          ...prev,
          name: d.productName,
          description: d.description ?? "",
        }))
        setSpecDetails({})
      }

      setIsEditModalOpen(true)
    } catch (e) {
      console.error(e)
      toast({ title: "Lỗi", description: "Không tải được chi tiết sản phẩm", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateProduct = async () => {
    if (!editingProductId) return
    if (!formData.name || !formData.category || !formData.supplierId || !formData.productTypeId) {
      toast({ title: "Lỗi", description: "Vui lòng điền đủ thông tin bắt buộc", variant: "destructive" })
      return
    }

    const supplier = suppliers.find((s) => String(s.supplierID) === formData.supplierId)
    const manufacturerName = supplier?.supplierName?.trim() || ""
    if (!manufacturerName) {
      toast({ title: "Lỗi", description: "Nhà cung cấp không hợp lệ", variant: "destructive" })
      return
    }

    setIsLoading(true)
    try {
      // specs -> SpecValuesJson (theo SpecKeyID) + GHÉP '#@' nếu có detail
      const nameToSpecKeyId = new Map<string, number>()
      specKeys.forEach((k) => nameToSpecKeyId.set(k.keyName, k.specKeyID))
      const specsArr = specKeys.map((k) => {
        const id = nameToSpecKeyId.get(k.keyName)!
        const mainRaw = formData.specifications[k.keyName]
        const main = mainRaw === undefined || mainRaw === null ? "" : String(mainRaw)
        const detail = (specDetails[k.keyName] ?? "").trim()
        const value = detail ? `${main}${SEP}${detail}` : main
        return { specKeyId: id, value }
      })

      const priceOriginal = formData.price
      const discountPercentage = discountPercent || 0

      const fd = new FormData()
      fd.append("ProductName", formData.name)
      fd.append("ProductTypeID", String(Number(formData.productTypeId) || 0))
      fd.append("Manufacturer", manufacturerName)
      fd.append("PriceOriginal", String(priceOriginal))
      fd.append("DiscountPercentage", String(discountPercentage))
      fd.append("Description", formData.description ?? "")
      fd.append("SpecValuesJson", JSON.stringify(specsArr))

      // Ảnh
      if (deletePrimary && !mainImageFile) fd.append("DeletePrimary", "true")
      if (deletedGalleryIds.length > 0) {
        fd.append("DeletedGalleryImageIdsJson", JSON.stringify(deletedGalleryIds))
      }
      if (mainImageFile) fd.append("MainImage", mainImageFile)
      if (newGalleryFiles.length > 0) newGalleryFiles.forEach((f) => fd.append("GalleryImages", f))

      const res = await fetch(`${apiBase}/api/Products/${editingProductId}`, {
        method: "PUT",
        body: fd,
      })
      await safeJson<any>(res)

      const after = Math.max(0, Math.round((priceOriginal * (100 - discountPercentage)) / 100))
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== String(editingProductId)) return p
          const newPrimaryInUi =
            deletePrimary && !mainImageFile ? "" : mainImageFile ? mainImagePreview || p.image : p.image
          return {
            ...p,
            name: formData.name,
            manufacturer: manufacturerName,
            category: formData.category,
            price: after,
            specifications: formData.specifications,
            image: newPrimaryInUi,
          }
        })
      )

      // đóng modal + reset ảnh tạm
      setIsEditModalOpen(false)
      setEditingProductId(null)
      setDeletePrimary(false)
      setMainImageFile(null)
      setExistingGallery([])
      setDeletedGalleryIds([])
      setNewGalleryFiles([])
      cleanupAllGallery()
      toast({ title: "Thành công", description: "Đã cập nhật sản phẩm" })
    } catch (e: any) {
      console.error(e)
      toast({ title: "Lỗi", description: e?.message || "Cập nhật thất bại", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteProduct = async (idStr: string) => {
    const id = Number(idStr)
    if (!id || Number.isNaN(id)) {
      toast({ title: "Lỗi", description: "ID sản phẩm không hợp lệ", variant: "destructive" })
      return
    }

    const ok = window.confirm(`Bạn chắc chắn muốn xóa sản phẩm #${id}? Hành động này không thể hoàn tác.`)
    if (!ok) return

    try {
      const res = await fetch(`${apiBase}/api/Products/${id}`, { method: "DELETE" })
      const txt = await res.text()
      if (!res.ok) throw new Error(txt || `HTTP ${res.status}`)

      setProducts((prev) => prev.filter((p) => p.id !== String(id)))
      setSelectedProducts((prev) => prev.filter((pid) => pid !== String(id)))

      toast({ title: "Thành công", description: `Đã xóa sản phẩm #${id}` })
    } catch (err: any) {
      console.error(err)
      toast({ title: "Lỗi", description: err?.message || "Xóa sản phẩm thất bại", variant: "destructive" })
    }
  }

  /* ====== Price & Discount handlers ====== */
  const onPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatVNDInput(e.target.value)
    setPriceText(formatted)
    setFormData((prev) => ({ ...prev, price: parseVNDInput(formatted) }))
  }

  const onDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let digits = e.target.value.replace(/\D/g, "")
    digits = digits.replace(/^0+(?=\d)/, "")
    if (digits === "" || digits === "0") {
      setDiscountText("")
      setDiscountPercent(0)
      return
    }
    let val = Math.min(100, Number(digits))
    if (val < 0) val = 0
    setDiscountText(String(val))
    setDiscountPercent(val)
  }

  const onDiscountBlur = () => {
    if (!discountText || Number(discountText) === 0) {
      setDiscountText("")
      setDiscountPercent(0)
    } else {
      const val = Math.min(100, Math.max(0, Number(discountText)))
      setDiscountText(String(val))
      setDiscountPercent(val)
    }
  }

  /* ====== Image helpers ====== */
  const cleanupMainImage = () => {
    if (mainImagePreview && isBlobUrl(mainImagePreview)) URL.revokeObjectURL(mainImagePreview)
    setMainImageFile(null)
    setMainImagePreview("")
  }
  const cleanupNewGallery = () => {
    newGalleryPreviews.forEach((url) => {
      if (isBlobUrl(url)) URL.revokeObjectURL(url)
    })
    setNewGalleryFiles([])
    setNewGalleryPreviews([])
  }
  const cleanupAllGallery = () => {
    cleanupNewGallery()
    setExistingGallery([])
    setDeletedGalleryIds([])
  }

  useEffect(() => {
    return () => {
      cleanupMainImage()
      cleanupAllGallery()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openMainImagePicker = () => {
    mainImageInputRef.current?.click()
  }
  const openGalleryPicker = () => {
    galleryInputRef.current?.click()
  }

  const onMainImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (mainImagePreview && isBlobUrl(mainImagePreview)) URL.revokeObjectURL(mainImagePreview)
    const url = URL.createObjectURL(file)
    setMainImageFile(file)
    setMainImagePreview(url)
    if (deletePrimary) setDeletePrimary(false)
  }

  const onGallerySelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const newPreviews = files.map((f) => URL.createObjectURL(f))
    setNewGalleryFiles((prev) => [...prev, ...files])
    setNewGalleryPreviews((prev) => [...prev, ...newPreviews])
  }

  const removeNewGalleryAt = (idx: number) => {
    setNewGalleryFiles((prev) => prev.filter((_, i) => i !== idx))
    setNewGalleryPreviews((prev) => {
      const target = prev[idx]
      if (target && isBlobUrl(target)) URL.revokeObjectURL(target)
      const copy = prev.slice()
      copy.splice(idx, 1)
      return copy
    })
  }

  const markDeleteExistingGallery = (imgId: number) => {
    setDeletedGalleryIds((prev) => (prev.includes(imgId) ? prev : [...prev, imgId]))
    setExistingGallery((prev) => prev.filter((g) => g.id !== imgId))
  }

  const deletePrimaryInEdit = () => {
    setDeletePrimary(true)
    if (mainImagePreview && isBlobUrl(mainImagePreview)) URL.revokeObjectURL(mainImagePreview)
    setMainImagePreview("")
    setMainImageFile(null)
  }

  /* ====== Excel (demo) ====== */
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    setUploadedFile(file ?? null)
    setPreviewData([])
  }

  const handleExcelImport = async () => {
    if (!uploadedFile || !selectedTheme) {
      toast({ title: "Lỗi", description: "Vui lòng chọn theme và tải file lên", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      toast({ title: "Thành công", description: `Đã gửi file import` })
      setIsExcelModalOpen(false)
      setUploadedFile(null)
      setPreviewData([])
      setSelectedTheme("")
    } catch {
      toast({ title: "Lỗi", description: "Có lỗi xảy ra khi nhập dữ liệu", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportExcel = () => {
    toast({ title: "Đang xuất Excel", description: "Đang chuẩn bị file..." })
  }

  const handleExportPDF = () => {
    toast({ title: "Đang xuất PDF", description: "Đang chuẩn bị file..." })
  }

  const applyFilters = () => {
    setIsFilterOpen(false)
    toast({ title: "Đã áp dụng bộ lọc", description: "Danh sách đã được lọc" })
  }

  const resetFilters = () => {
    setFilters({
      name: "",
      category: "",
      manufacturer: "",
      priceMin: "",
      priceMax: "",
      stockStatus: "",
      dateFrom: "",
      dateTo: "",
    })
  }

  /* ====== UI ====== */
  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Quản lý Sản phẩm</h1>
            <p className="text-sm text-gray-500">Quản lý toàn bộ sản phẩm trong hệ thống</p>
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
            <span className="text-gray-900 font-medium">CRUD</span>
          </div>

          {/* Header with Icon */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Danh sách Sản phẩm</h2>
              <p className="text-gray-600">Tổng cộng {products.length} sản phẩm</p>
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
                      placeholder="🔍 Tìm kiếm sản phẩm..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Button variant="outline" onClick={() => setIsFilterOpen(true)}>
                    <Filter className="w-4 h-4 mr-2" />
                    Lọc
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button onClick={openAddModal} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm Thủ Công
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="border-green-600 text-green-600 hover:bg-green-50 bg-transparent"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Thêm bằng Excel
                        <ChevronDown className="w-4 h-4 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => setIsExcelModalOpen(true)}>
                        <Upload className="w-4 h-4 mr-2" />
                        Nhập từ Excel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button variant="outline" onClick={handleExportExcel}>
                    <Download className="w-4 h-4 mr-2" />
                    Xuất Excel
                  </Button>

                  <Button variant="outline" onClick={handleExportPDF}>
                    <FileText className="w-4 h-4 mr-2" />
                    Xuất PDF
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
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedProducts.length === paginatedProducts.length && paginatedProducts.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="font-semibold w-16">ID</TableHead>
                      <TableHead className="font-semibold min-w-[320px]">Sản phẩm</TableHead>
                      <TableHead className="font-semibold min-w-[100px]">Loại SP</TableHead>
                      <TableHead className="font-semibold min-w-[120px]">Nhà CC</TableHead>
                      <TableHead className="font-semibold min-w-[80px]">Số lượng</TableHead>
                      <TableHead className="font-semibold min-w-[140px] text-right">Giá</TableHead>
                      <TableHead className="font-semibold min-w-[100px]">Ngày tạo</TableHead>
                      <TableHead className="font-semibold min-w-[110px] text-center">Trạng thái</TableHead>
                      <TableHead className="font-semibold min-w-[120px] text-center">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedProducts.map((product) => (
                      <TableRow key={product.id} className="hover:bg-gray-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedProducts.includes(product.id)}
                            onCheckedChange={(checked) => handleSelectProduct(product.id, Boolean(checked))}
                          />
                        </TableCell>
                        <TableCell className="font-medium">#{product.id}</TableCell>
                        <TableCell className="min-w-[320px]">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                              {product.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                              ) : (
                                <ShoppingCart className="w-5 h-5 text-gray-500" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-gray-900 truncate max-w-[200px]" title={product.name}>
                                {product.name}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="min-w-[100px]">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 whitespace-nowrap">
                            {product.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="min-w-[120px] font-medium">{product.manufacturer}</TableCell>
                        <TableCell className="min-w-[80px]">
                          <Badge variant={product.quantity > 0 ? "secondary" : "destructive"} className="whitespace-nowrap">
                            {product.quantity} cái
                          </Badge>
                        </TableCell>
                        <TableCell className="min-w-[140px] font-medium text-right">
                          {formatPriceCell(product.price)}
                        </TableCell>
                        <TableCell className="min-w-[100px] text-gray-600">{product.createdAt}</TableCell>
                        <TableCell className="min-w-[110px] text-center">{getStatusBadge(product.status)}</TableCell>
                        <TableCell className="min-w-[120px]">
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-blue-600 hover:bg-blue-50 bg-transparent h-8 w-8 p-0"
                              title="Xem chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-green-600 hover:bg-green-50 bg-transparent h-8 w-8 p-0"
                              title="Chỉnh sửa"
                              onClick={() => openEditModal(product.id)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:bg-red-50 bg-transparent h-8 w-8 p-0"
                              title="Xóa"
                              onClick={() => handleDeleteProduct(product.id)}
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

                      {totalPages > 5 && <PaginationEllipsis />}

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

      {/* Add Product Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
              Thêm Sản phẩm Mới
            </DialogTitle>
            <DialogDescription>Nhập thông tin chi tiết cho sản phẩm mới</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Thông tin chung</h3>

              <div className="space-y-2">
                <Label htmlFor="product-name">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="product-name"
                  placeholder="VD: Laptop Gaming ROG..."
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Mô tả</Label>
                <Textarea
                  id="description"
                  placeholder="Mô tả chi tiết sản phẩm..."
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="manufacturer">
                    Nhà cung cấp <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.supplierId}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, supplierId: value }))}
                  >
                    <SelectTrigger id="manufacturer">
                      <SelectValue placeholder={suppliersLoading ? "Đang tải..." : "Chọn nhà cung cấp"} />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.length > 0 ? (
                        suppliers.map((s) => (
                          <SelectItem key={s.supplierID} value={String(s.supplierID)}>
                            {s.supplierName}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="__none__" disabled>
                          {suppliersLoading ? "Đang tải nhà cung cấp..." : "Chưa có nhà cung cấp"}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">
                  Giá <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price"
                  type="text"
                  inputMode="numeric"
                  placeholder="VD: 12.500.000"
                  value={priceText}
                  onChange={onPriceChange}
                  onBlur={() => setPriceText((prev) => formatVNDInput(prev))}
                />
              </div>

              {/* Discount */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="discount">Giảm giá (%)</Label>
                  <Input
                    id="discount"
                    type="text"
                    inputMode="numeric"
                    placeholder="VD: 10"
                    value={discountText}
                    onChange={onDiscountChange}
                    onBlur={onDiscountBlur}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Giá sau giảm</Label>
                  <Input
                    readOnly
                    value={new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(discountedPrice)}
                    placeholder="Tự tính từ Giá & % giảm"
                  />
                </div>
              </div>

              {/* Ảnh đại diện */}
              <div className="space-y-2">
                <Label>Ảnh đại diện</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  {mainImagePreview ? (
                    <div className="flex flex-col items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mainImagePreview} alt="Ảnh đại diện" className="w-40 h-40 object-cover rounded-lg border" />
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="bg-transparent" onClick={openMainImagePicker}>
                          <ImageIcon className="w-4 h-4 mr-2" /> Đổi ảnh
                        </Button>
                        <Button variant="outline" size="sm" className="bg-transparent text-red-600" onClick={cleanupMainImage}>
                          <Trash2 className="w-4 h-4 mr-2" /> Xóa ảnh
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-500">Kéo thả ảnh vào đây hoặc</p>
                      <Button variant="outline" size="sm" className="mt-2 bg-transparent" onClick={openMainImagePicker}>
                        Chọn ảnh
                      </Button>
                    </>
                  )}
                  <input
                    ref={mainImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onMainImageSelected}
                  />
                </div>
              </div>

              {/* Gallery images */}
              <div className="space-y-2">
                <Label>Ảnh sản phẩm (nhiều ảnh)</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">Bạn có thể chọn nhiều ảnh cùng lúc</p>
                    <Button variant="outline" size="sm" className="bg-transparent" onClick={openGalleryPicker}>
                      <Upload className="w-4 h-4 mr-2" />
                      Thêm ảnh
                    </Button>
                  </div>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={onGallerySelected}
                  />

                  {newGalleryPreviews.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-4">
                      {newGalleryPreviews.map((url, idx) => (
                        <div key={url + idx} className="relative group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt={`Ảnh ${idx + 1}`} className="w-full h-24 object-cover rounded-lg border" />
                          <button
                            type="button"
                            onClick={() => removeNewGalleryAt(idx)}
                            className="absolute top-1 right-1 bg-white/90 rounded-full p-1 shadow hover:bg-white"
                            title="Xóa ảnh"
                          >
                            <X className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center text-gray-400 gap-2 mt-3">
                      <ImageIcon className="w-4 h-4" /> Chưa có ảnh nào
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Product Type & Specifications */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Loại sản phẩm & Thông số</h3>
                <Button variant="outline" size="sm">Tải theme</Button>
              </div>

              {/* Product Type select */}
              <div className="space-y-2">
                <Label>
                  Chọn loại sản phẩm <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.productTypeId} onValueChange={handleSelectProductType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại sản phẩm" />
                  </SelectTrigger>
                  <SelectContent>
                    {productTypes.map((pt) => (
                      <SelectItem key={pt.productTypeID} value={pt.productTypeID.toString()}>
                        {pt.categoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Dynamic Specifications */}
              {specKeys.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-gray-600" />
                    <h4 className="font-medium">THÔNG SỐ KỸ THUẬT</h4>
                  </div>

                  <Card className="bg-gray-50">
                    <CardContent className="p-4 space-y-3">
                      {specKeys.map((key) => {
                        const keyName = key.keyName
                        const dataType = (key.dataType || "string").toLowerCase()
                        const isRequired = key.isRequired
                        const hasDetail = Boolean(key.validationRules && key.validationRules.trim() !== "")

                        return (
                          <div key={key.specKeyID} className="space-y-2">
                            <div className={`grid ${hasDetail ? "grid-cols-2 gap-3" : "grid-cols-1"} items-start`}>
                              <div className="space-y-1">
                                <Label>
                                  {keyName} {isRequired && <span className="text-red-500">*</span>}
                                </Label>

                                {dataType === "string" && (
                                  <Input
                                    placeholder={`Nhập ${keyName}`}
                                    value={(formData.specifications[keyName] as string) ?? ""}
                                    onChange={(e) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        specifications: { ...prev.specifications, [keyName]: e.target.value },
                                      }))
                                    }
                                  />
                                )}

                                {dataType === "number" && (
                                  <Input
                                    type="number"
                                    placeholder={`Nhập ${keyName}`}
                                    value={String((formData.specifications[keyName] as number) ?? "")}
                                    onChange={(e) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        specifications: {
                                          ...prev.specifications,
                                          [keyName]: e.target.value === "" ? "" : Number(e.target.value),
                                        },
                                      }))
                                    }
                                  />
                                )}

                                {dataType === "boolean" && (() => {
                                  const val = Boolean(formData.specifications[keyName])
                                  return (
                                    <div className="flex items-center justify-between rounded-lg border bg-white p-3">
                                      <div className="flex items-center gap-3">
                                        <Badge
                                          className={`w-14 h-7 flex items-center justify-center transition-colors duration-200
                                            ${val ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-700"}`}
                                        >
                                          {val ? "Có" : "Không"}
                                        </Badge>

                                        <Switch
                                          checked={val}
                                          onCheckedChange={(checked: boolean) =>
                                            setFormData((prev) => ({
                                              ...prev,
                                              specifications: { ...prev.specifications, [keyName]: checked },
                                            }))
                                          }
                                          aria-label={keyName}
                                        />
                                      </div>
                                    </div>
                                  )
                                })()}

                                {dataType === "image-url" && (
                                  <Input
                                    type="url"
                                    placeholder={`https://... (URL ảnh cho ${keyName})`}
                                    value={(formData.specifications[keyName] as string) ?? ""}
                                    onChange={(e) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        specifications: { ...prev.specifications, [keyName]: e.target.value },
                                      }))
                                    }
                                  />
                                )}
                              </div>

                              {/* Ô "mô tả chi tiết" – chỉ hiện khi ValidationRules có giá trị */}
                              {hasDetail && (
                                <div className="space-y-1">
                                  <Label>{key.validationRules}</Label>
                                  <Input
                                    placeholder={`Nhập ${key.validationRules}`}
                                    value={specDetails[keyName] ?? ""}
                                    onChange={(e) =>
                                      setSpecDetails((prev) => ({
                                        ...prev,
                                        [keyName]: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)} disabled={isLoading}>
              <X className="w-4 h-4 mr-2" />
              Hủy
            </Button>
            <Button onClick={handleAddProduct} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Đang lưu..." : "Lưu Sản phẩm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-green-600" />
              Cập nhật Sản phẩm
            </DialogTitle>
            <DialogDescription>Chỉnh sửa thông tin chi tiết sản phẩm</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Thông tin chung</h3>

              <div className="space-y-2">
                <Label htmlFor="product-name-edit">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="product-name-edit"
                  placeholder="VD: Laptop Gaming ROG..."
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description-edit">Mô tả</Label>
                <Textarea
                  id="description-edit"
                  placeholder="Mô tả chi tiết sản phẩm..."
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="manufacturer-edit">
                    Nhà cung cấp <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.supplierId}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, supplierId: value }))}
                  >
                    <SelectTrigger id="manufacturer-edit">
                      <SelectValue placeholder={suppliersLoading ? "Đang tải..." : "Chọn nhà cung cấp"} />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.length > 0 ? (
                        suppliers.map((s) => (
                          <SelectItem key={s.supplierID} value={String(s.supplierID)}>
                            {s.supplierName}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="__none__" disabled>
                          {suppliersLoading ? "Đang tải nhà cung cấp..." : "Chưa có nhà cung cấp"}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price-edit">
                  Giá <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price-edit"
                  type="text"
                  inputMode="numeric"
                  placeholder="VD: 12.500.000"
                  value={priceText}
                  onChange={onPriceChange}
                  onBlur={() => setPriceText((prev) => formatVNDInput(prev))}
                />
              </div>

              {/* Discount */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="discount-edit">Giảm giá (%)</Label>
                  <Input
                    id="discount-edit"
                    type="text"
                    inputMode="numeric"
                    placeholder="VD: 10"
                    value={discountText}
                    onChange={onDiscountChange}
                    onBlur={onDiscountBlur}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Giá sau giảm</Label>
                  <Input
                    readOnly
                    value={new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(discountedPrice)}
                    placeholder="Tự tính từ Giá & % giảm"
                  />
                </div>
              </div>

              {/* Ảnh đại diện (EDIT) */}
              <div className="space-y-2">
                <Label>Ảnh đại diện</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  {mainImagePreview ? (
                    <div className="flex flex-col items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mainImagePreview} alt="Ảnh đại diện" className="w-40 h-40 object-cover rounded-lg border" />
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="bg-transparent" onClick={openMainImagePicker}>
                          <ImageIcon className="w-4 h-4 mr-2" /> Đổi ảnh
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-transparent text-red-600"
                          onClick={deletePrimaryInEdit}
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Xóa ảnh
                        </Button>
                      </div>
                      {deletePrimary && !mainImageFile && (
                        <p className="text-xs text-red-600">Sẽ xoá ảnh đại diện khi lưu (và không thay ảnh mới).</p>
                      )}
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-500">Chưa có ảnh đại diện (hoặc đã xoá). Chọn để tải lên:</p>
                      <Button variant="outline" size="sm" className="mt-2 bg-transparent" onClick={openMainImagePicker}>
                        Chọn ảnh
                      </Button>
                    </>
                  )}
                  <input
                    ref={mainImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onMainImageSelected}
                  />
                </div>
              </div>

              {/* Gallery images (EDIT) */}
              <div className="space-y-2">
                <Label>Ảnh sản phẩm (nhiều ảnh)</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">Bạn có thể chọn nhiều ảnh cùng lúc</p>
                    <Button variant="outline" size="sm" className="bg-transparent" onClick={openGalleryPicker}>
                      <Upload className="w-4 h-4 mr-2" />
                      Thêm ảnh
                    </Button>
                  </div>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={onGallerySelected}
                  />

                  {/* Ảnh CŨ */}
                  {existingGallery.length > 0 && (
                    <>
                      <p className="text-sm font-medium mt-3">Ảnh hiện có</p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-2">
                        {existingGallery.map((g) => (
                          <div key={g.id} className="relative group">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={g.url} alt={`Ảnh #${g.id}`} className="w-full h-24 object-cover rounded-lg border" />
                            <button
                              type="button"
                              onClick={() => markDeleteExistingGallery(g.id)}
                              className="absolute top-1 right-1 bg-white/90 rounded-full p-1 shadow hover:bg-white"
                              title="Xóa ảnh này khi lưu"
                            >
                              <X className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Ảnh MỚI */}
                  {newGalleryPreviews.length > 0 && (
                    <>
                      <p className="text-sm font-medium mt-4">Ảnh mới thêm</p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-2">
                        {newGalleryPreviews.map((url, idx) => (
                          <div key={url + idx} className="relative group">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt={`Ảnh mới ${idx + 1}`} className="w-full h-24 object-cover rounded-lg border" />
                            <button
                              type="button"
                              onClick={() => removeNewGalleryAt(idx)}
                              className="absolute top-1 right-1 bg-white/90 rounded-full p-1 shadow hover:bg-white"
                              title="Bỏ ảnh này"
                            >
                              <X className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {existingGallery.length === 0 && newGalleryPreviews.length === 0 && (
                    <div className="flex items-center justify-center text-gray-400 gap-2 mt-3">
                      <ImageIcon className="w-4 h-4" /> Chưa có ảnh nào
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Product Type & Specifications */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Loại sản phẩm & Thông số</h3>
                <Button variant="outline" size="sm">Tải theme</Button>
              </div>

              {/* Product Type select */}
              <div className="space-y-2">
                <Label>
                  Chọn loại sản phẩm <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.productTypeId} onValueChange={handleSelectProductType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại sản phẩm" />
                  </SelectTrigger>
                  <SelectContent>
                    {productTypes.map((pt) => (
                      <SelectItem key={pt.productTypeID} value={pt.productTypeID.toString()}>
                        {pt.categoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Dynamic Specifications */}
              {specKeys.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-gray-600" />
                    <h4 className="font-medium">THÔNG SỐ KỸ THUẬT</h4>
                  </div>

                  <Card className="bg-gray-50">
                    <CardContent className="p-4 space-y-3">
                      {specKeys.map((key) => {
                        const keyName = key.keyName
                        const dataType = (key.dataType || "string").toLowerCase()
                        const isRequired = key.isRequired
                        const hasDetail = Boolean(key.validationRules && key.validationRules.trim() !== "")

                        return (
                          <div key={key.specKeyID} className="space-y-2">
                            <div className={`grid ${hasDetail ? "grid-cols-2 gap-3" : "grid-cols-1"} items-start`}>
                              <div className="space-y-1">
                                <Label>
                                  {keyName} {isRequired && <span className="text-red-500">*</span>}
                                </Label>

                                {dataType === "string" && (
                                  <Input
                                    placeholder={`Nhập ${keyName}`}
                                    value={(formData.specifications[keyName] as string) ?? ""}
                                    onChange={(e) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        specifications: { ...prev.specifications, [keyName]: e.target.value },
                                      }))
                                    }
                                  />
                                )}

                                {dataType === "number" && (
                                  <Input
                                    type="number"
                                    placeholder={`Nhập ${keyName}`}
                                    value={String((formData.specifications[keyName] as number) ?? "")}
                                    onChange={(e) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        specifications: {
                                          ...prev.specifications,
                                          [keyName]: e.target.value === "" ? "" : Number(e.target.value),
                                        },
                                      }))
                                    }
                                  />
                                )}

                                {dataType === "boolean" && (() => {
                                  const val = Boolean(formData.specifications[keyName])
                                  return (
                                    <div className="flex items-center justify-between rounded-lg border bg-white p-3">
                                      <div className="flex items-center gap-3">
                                        <Badge
                                          className={`w-14 h-7 flex items-center justify-center transition-colors duration-200
                                            ${val ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-700"}`}
                                        >
                                          {val ? "Có" : "Không"}
                                        </Badge>

                                        <Switch
                                          checked={val}
                                          onCheckedChange={(checked: boolean) =>
                                            setFormData((prev) => ({
                                              ...prev,
                                              specifications: { ...prev.specifications, [keyName]: checked },
                                            }))
                                          }
                                          aria-label={keyName}
                                        />
                                      </div>
                                    </div>
                                  )
                                })()}

                                {dataType === "image-url" && (
                                  <Input
                                    type="url"
                                    placeholder={`https://... (URL ảnh cho ${keyName})`}
                                    value={(formData.specifications[keyName] as string) ?? ""}
                                    onChange={(e) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        specifications: { ...prev.specifications, [keyName]: e.target.value },
                                      }))
                                    }
                                  />
                                )}
                              </div>

                              {/* Ô "mô tả chi tiết" – chỉ hiện khi ValidationRules có giá trị */}
                              {hasDetail && (
                                <div className="space-y-1">
                                  <Label>{key.validationRules}</Label>
                                  <Input
                                    placeholder={`Nhập ${key.validationRules}`}
                                    value={specDetails[keyName] ?? ""}
                                    onChange={(e) =>
                                      setSpecDetails((prev) => ({
                                        ...prev,
                                        [keyName]: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)} disabled={isLoading}>
              <X className="w-4 h-4 mr-2" />
              Hủy
            </Button>
            <Button
              onClick={handleUpdateProduct}
              disabled={isLoading || !editingProductId}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Excel Import Modal */}
      <Dialog open={isExcelModalOpen} onOpenChange={setIsExcelModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-green-600" />
              Nhập Sản phẩm bằng Excel
            </DialogTitle>
            <DialogDescription>Nhập hàng loạt sản phẩm từ file Excel</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Step 1: Choose Theme */}
            <div className="space-y-3">
              <h3 className="font-semibold">Bước 1: Chọn Theme</h3>
              <div className="flex flex-wrap gap-2">
                {productTypes
                  .filter((pt) => pt.themeID)
                  .map((pt) => (
                    <Button
                      key={`${pt.productTypeID}-${pt.themeID}`}
                      variant={selectedTheme === String(pt.themeID) ? "default" : "outline"}
                      onClick={() => setSelectedTheme(String(pt.themeID))}
                      className="text-sm"
                    >
                      {pt.themeName ?? `Theme #${pt.themeID}`} — {pt.categoryName}
                    </Button>
                  ))}
              </div>
              {selectedTheme && (
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Tải mẫu Excel
                </Button>
              )}
            </div>

            <Separator />

            {/* Step 2: Upload File */}
            <div className="space-y-3">
              <h3 className="font-semibold">Bước 2: Tải file lên</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium mb-2">Kéo thả file Excel vào đây hoặc</p>
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" id="excel-upload" />
                <label htmlFor="excel-upload">
                  <Button variant="outline" className="cursor-pointer bg-transparent">
                    Chọn file
                  </Button>
                </label>
                <p className="text-sm text-gray-500 mt-2">Hỗ trợ .xlsx, .csv ≤10MB</p>
              </div>
            </div>

            {/* Step 3: Preview Data (demo) */}
            {uploadedFile && previewData.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Bước 3: Xác nhận dữ liệu</h3>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setUploadedFile(null)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Xóa file
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Tải lại
                      </Button>
                    </div>
                  </div>

                  <Card>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead>ID</TableHead>
                              <TableHead>Tên SP</TableHead>
                              <TableHead>Thuộc tính 1</TableHead>
                              <TableHead>Thuộc tính 2</TableHead>
                              <TableHead>Giá</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {previewData.slice(0, 5).map((row, index) => (
                              <TableRow key={index}>
                                <TableCell>{row.id}</TableCell>
                                <TableCell>{row.name}</TableCell>
                                <TableCell>{String(row["attr1"] ?? "")}</TableCell>
                                <TableCell>{String(row["attr2"] ?? "")}</TableCell>
                                <TableCell>
                                  {typeof row["price"] === "number"
                                    ? formatPriceCell(row["price"])
                                    : String(row["price"] ?? "")}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                  <p className="text-sm text-gray-500">Hiển thị 5 dòng đầu tiên. Tổng cộng: {previewData.length} sản phẩm</p>
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExcelModalOpen(false)} disabled={isLoading}>
              <X className="w-4 h-4 mr-2" />
              Hủy
            </Button>
            <Button
              onClick={handleExcelImport}
              disabled={isLoading || !uploadedFile || !selectedTheme}
              className="bg-green-600 hover:bg-green-700"
            >
              <Upload className="w-4 h-4 mr-2" />
              {isLoading ? "Đang nhập..." : "Nhập dữ liệu"}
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
              Bộ lọc Nâng cao
            </SheetTitle>
            <SheetDescription>Lọc sản phẩm theo các tiêu chí</SheetDescription>
          </SheetHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="filter-name">Tên sản phẩm</Label>
              <Input
                id="filter-name"
                placeholder="Nhập tên sản phẩm..."
                value={filters.name}
                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-category">Loại sản phẩm</Label>
              <Select
                value={filters.category}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {categoryOptions.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-manufacturer">Nhà cung cấp</Label>
              <Input
                id="filter-manufacturer"
                placeholder="Nhập nhà cung cấp..."
                value={filters.manufacturer}
                onChange={(e) => setFilters((prev) => ({ ...prev, manufacturer: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Khoảng giá</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Từ"
                  value={filters.priceMin}
                  onChange={(e) => setFilters((prev) => ({ ...prev, priceMin: e.target.value }))}
                />
                <Input
                  placeholder="Đến"
                  value={filters.priceMax}
                  onChange={(e) => setFilters((prev) => ({ ...prev, priceMax: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-stock">Tồn kho</Label>
              <Select
                value={filters.stockStatus}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, stockStatus: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="in_stock">Còn hàng</SelectItem>
                  <SelectItem value="out_of_stock">Hết hàng</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Ngày tạo</Label>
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
              <Button variant="outline" onClick={resetFilters} className="flex-1 bg-transparent">
                Đặt lại
              </Button>
              <Button onClick={applyFilters} className="flex-1 bg-blue-600 hover:bg-blue-700">
                Áp dụng
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
