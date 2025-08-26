"use client"

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
const INVOICE_NO_KEY = "pcbest_invoice_no"

type OrderDetailDto = {
  ordersDetailID?: number
  ordersID: number
  productID: number
  quantity: number
  unitPrice: number
}

type ProductDto = {
  productID: number
  productName: string
}

function VND(n: number) {
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(n) + "đ"
}
function todayVN() {
  const now = new Date()
  const d = now.getDate().toString().padStart(2, "0")
  const m = (now.getMonth() + 1).toString().padStart(2, "0")
  const y = now.getFullYear().toString()
  return { d, m, y }
}
function getAndIncreaseInvoiceNo() {
  const cur = Number(localStorage.getItem(INVOICE_NO_KEY) || "0")
  const next = Number.isFinite(cur) && cur > 0 ? cur + 1 : 1
  localStorage.setItem(INVOICE_NO_KEY, String(next))
  return next
}

function getLocalUserEmail(): string {
  // cố gắng đọc vài key phổ biến
  const candidates = ["user", "User", "currentUser", "profile", "pcbest_user"]
  for (const k of candidates) {
    try {
      const raw = localStorage.getItem(k)
      if (!raw) continue
      const obj = JSON.parse(raw)
      const email =
        obj?.email ??
        obj?.Email ??
        obj?.user?.email ??
        obj?.profile?.email ??
        obj?.data?.email
      if (typeof email === "string" && email.includes("@")) return email
    } catch {
      /* ignore */
    }
  }
  // fallback nếu BE từng lưu riêng email
  const direct = localStorage.getItem("email") || localStorage.getItem("Email")
  if (direct && direct.includes("@")) return direct
  return ""
}

interface InvoiceProps {
  ordersId: number
  ordersName: string
  onCloseDialog?: () => void
}

export default function Invoice({ ordersId, ordersName, onCloseDialog }: InvoiceProps) {
  const [details, setDetails] = useState<OrderDetailDto[]>([])
  const [productMap, setProductMap] = useState<Record<number, ProductDto>>({})
  const [invoiceNo, setInvoiceNo] = useState<number | null>(null)

  // ====== Email send options ======
  type SendMode = "user" | "custom"
  const [sendMode, setSendMode] = useState<SendMode>("user")
  const [userEmail, setUserEmail] = useState<string>("")
  const [customEmail, setCustomEmail] = useState<string>("")
  const [emailSent, setEmailSent] = useState(false)
  const chosenEmail = sendMode === "user" ? userEmail : customEmail

  // Lấy chi tiết đơn & tên sản phẩm
  useEffect(() => {
    const load = async () => {
      try {
        // 1) OrdersDetail theo ordersId (thử nhiều endpoint)
        let res = await fetch(`${apiBase}/api/OrdersDetail/by-order/${ordersId}`, { cache: "no-store" })
        if (!res.ok) res = await fetch(`${apiBase}/api/OrdersDetail?ordersId=${ordersId}`, { cache: "no-store" })
        if (!res.ok) res = await fetch(`${apiBase}/api/Orders/${ordersId}/details`, { cache: "no-store" })
        if (!res.ok) throw new Error("Không tải được chi tiết đơn hàng")

        const raw = await res.json()
        const list: OrderDetailDto[] = Array.isArray(raw)
          ? raw.map((x) => ({
              ordersDetailID: x.ordersDetailID ?? x.OrderDetailID ?? x.OrdersDetailID,
              ordersID: x.ordersID ?? x.OrdersID ?? ordersId,
              productID: x.productID ?? x.ProductID,
              quantity: x.quantity ?? x.Quantity ?? 0,
              unitPrice: Number(x.unitPrice ?? x.UnitPrice ?? 0),
            }))
          : []
        setDetails(list)

        // 2) Map tên sản phẩm
        const ids = Array.from(new Set(list.map((d) => d.productID))).filter(Boolean)
        const map: Record<number, ProductDto> = {}
        await Promise.all(
          ids.map(async (pid) => {
            try {
              const pr = await fetch(`${apiBase}/api/Products/${pid}`, { cache: "no-store" })
              if (pr.ok) {
                const p = await pr.json()
                map[pid] = {
                  productID: p.productID ?? p.ProductID ?? pid,
                  productName: p.productName ?? p.ProductName ?? `#${pid}`,
                }
              } else {
                map[pid] = { productID: pid, productName: `#${pid}` }
              }
            } catch {
              map[pid] = { productID: pid, productName: `#${pid}` }
            }
          })
        )
        setProductMap(map)
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [ordersId])

  // Số hóa đơn tự tăng khi mở
  useEffect(() => {
    const n = getAndIncreaseInvoiceNo()
    setInvoiceNo(n)
  }, [])

  // Lấy email user từ localStorage
  useEffect(() => {
    setUserEmail(getLocalUserEmail())
  }, [])

  // Tính tổng & VAT 10%
  const computed = useMemo(() => {
    const sub = details.reduce((sum, d) => sum + d.unitPrice * d.quantity, 0)
    const vat = Math.round(sub * 0.1)
    const total = sub + vat
    return { sub, vat, total }
  }, [details])

  // Chuẩn dữ liệu items để render/email/pdf
  const tableItems = useMemo(() => {
    return details.map((d, idx) => {
      const name = productMap[d.productID]?.productName || `#${d.productID}`
      const amount = d.unitPrice * d.quantity
      return {
        no: idx + 1,
        itemCode: String(d.productID),
        description: name,
        unit: "Cái",
        qty: d.quantity,
        unitPrice: VND(d.unitPrice),
        amount: VND(amount),
        vatRate: "10%",
        vatAmount: VND(Math.round(amount * 0.1)),
        total: VND(Math.round(amount * 1.1)),
      }
    })
  }, [details, productMap])

  const invoiceData = useMemo(() => {
    const { d, m, y } = todayVN()
    return {
      sellerInfo: {
        name: "PCBEST",
        taxCode: "031####-###",
        address: "1561 đường Phạm Văn Thuận, khu phố 3, P. Thống Nhất, TP. Biên Hoà, Đồng Nai",
        phone: "1900.5301",
        accountNo: "0769782155",
        bankName: "MB BANK",
      },
      invoiceHeader: {
        title: "HÓA ĐƠN ĐIỆN TỬ",
        subtitle1: "(Bản thể hiện của hóa đơn điện tử)",
        subtitle2: "(Electronic invoice display)",
        date: { day: d, month: m, year: y },
        taxAuthorityCode: "M1-##-#####-#########",
        serial: "PCB-2025",
        invoiceNo: String(invoiceNo ?? ""),
      },
      buyerInfo: {
        issueOf: "PCBEST",
        vatCode: "",
        address: "",
        storeCode: "",
        reference: `PCB${ordersId}`,
        customerName: ordersName || "",
        companyName: "",
        buyerTaxCode: "",
        buyerAddress: "",
        paymentMethod: "TM/CK",
      },
      items: tableItems,
      totals: {
        invoiceTotal: VND(computed.sub),
        totalVatAmount: VND(computed.vat),
        finalTotal: VND(computed.total),
      },
    }
  }, [invoiceNo, ordersId, ordersName, tableItems, computed])

  // ===========================
  // Email template (UI CŨ)
  // ===========================
  const generateInvoiceHtml = (data: any) => {
    const itemsHtml = data.items
      .map(
        (item: any) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #0891b2; font-size: 14px; color: #0c4a6e;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #0891b2; text-align: center; font-size: 14px; color: #0c4a6e;">${item.qty}</td>
      <td style="padding: 12px; border-bottom: 1px solid #0891b2; text-align: right; font-size: 14px; font-weight: 600; color: #0c4a6e;">${item.total}</td>
    </tr>
  `
      )
      .join("")

    return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #0891b2; border-radius: 8px; overflow: hidden;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); padding: 20px; text-align: center;">
        <h1 style="color: #ffffff; font-size: 22px; font-weight: 700; margin: 0 0 8px 0;">HÓA ĐƠN ĐIỆN TỬ</h1>
        <p style="color: #f0f9ff; font-size: 14px; margin: 0;">Cảm ơn quý khách đã sử dụng dịch vụ của chúng tôi</p>
      </div>

      <!-- Company & Invoice Info -->
      <div style="padding: 20px; background-color: #f0f9ff; border-bottom: 1px solid #0891b2;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="width: 70%;">
              <p style="font-size: 14px; color: #0c4a6e; margin: 0 0 8px 0;"><strong>Từ:</strong> ${data.sellerInfo.name}</p>
              <p style="font-size: 14px; color: #0369a1; margin: 0 0 8px 0;">Điện thoại: ${data.sellerInfo.phone}</p>
            </td>
            <td style="width: 30%; text-align: right;">
              <img src="https://res.cloudinary.com/de8emj0f5/image/upload/v1754452450/logo_cocgn5.png?key=aeh6n" alt="Logo" style="max-width: 60px; height: auto; border-radius: 4px;">
            </td>
          </tr>
        </table>
      </div>

      <!-- Invoice Details -->
      <div style="padding: 20px; background-color: #ffffff;">
        <div style="background-color: #f0f9ff; padding: 16px; border-radius: 6px; border: 1px solid #0891b2; margin-bottom: 20px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="width: 50%;">
                <p style="font-size: 14px; color: #0c4a6e; margin: 0 0 8px 0;"><strong>Số hóa đơn:</strong> ${data.invoiceHeader.invoiceNo}</p>
                <p style="font-size: 14px; color: #0c4a6e; margin: 0;"><strong>Ngày:</strong> ${data.invoiceHeader.date.day}/${data.invoiceHeader.date.month}/${data.invoiceHeader.date.year}</p>
              </td>
              <td style="width: 50%; text-align: right;">
                <p style="font-size: 14px; color: #0c4a6e; margin: 0 0 8px 0;"><strong>Khách hàng:</strong></p>
                <p style="font-size: 14px; color: #0369a1; margin: 0;">${data.buyerInfo.customerName}</p>
              </td>
            </tr>
          </table>
        </div>

        <!-- Simple Items Table -->
        <h3 style="color: #0c4a6e; font-size: 16px; margin-bottom: 12px; border-bottom: 2px solid #0ea5e9; padding-bottom: 6px;">Chi tiết đơn hàng</h3>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: 1px solid #0891b2; border-radius: 6px; overflow: hidden;">
          <thead>
            <tr style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);">
              <th style="padding: 12px; text-align: left; color: #ffffff; font-weight: 600; font-size: 14px;">Sản phẩm</th>
              <th style="padding: 12px; text-align: center; color: #ffffff; font-weight: 600; font-size: 14px; width: 80px;">SL</th>
              <th style="padding: 12px; text-align: right; color: #ffffff; font-weight: 600; font-size: 14px; width: 120px;">Thành tiền</th>
            </tr>
          </thead>
          <tbody style="background-color: #ffffff;">
            ${itemsHtml}
          </tbody>
        </table>
      </div>

      <!-- Total -->
      <div style="padding: 20px; background-color: #f0f9ff; text-align: center;">
        <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); color: #ffffff; padding: 16px; border-radius: 8px; display: inline-block; min-width: 250px;">
          <p style="font-size: 16px; font-weight: 700; margin: 0;">TỔNG THANH TOÁN</p>
          <p style="font-size: 24px; font-weight: 700; margin: 8px 0 0 0;">${data.totals.finalTotal}</p>
        </div>
      </div>

      <!-- Footer -->
      <div style="padding: 16px; text-align: center; background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); color: #ffffff;">
        <p style="font-size: 13px; margin: 0 0 4px 0;">📧 Hóa đơn chi tiết đã được đính kèm dưới dạng file PDF</p>
        <p style="font-size: 12px; color: #f0f9ff; margin: 0;">Hotline hỗ trợ: ${data.sellerInfo.phone}</p>
      </div>
    </div>
  `
  }

  // HTML chi tiết để render PDF phía server
  const generatePdfHtml = (data: any) => {
    const headers = [
      { key: "no", label: "STT", width: "32px" },
      { key: "itemCode", label: "Mã hàng hóa", width: "80px" },
      { key: "description", label: "Tên hàng hóa, dịch vụ", width: "auto" },
      { key: "unit", label: "ĐVT", width: "64px" },
      { key: "qty", label: "SL", width: "48px" },
      { key: "unitPrice", label: "Đơn giá", width: "96px" },
      { key: "amount", label: "Thành tiền", width: "96px" },
      { key: "vatRate", label: "Thuế suất", width: "72px" },
      { key: "vatAmount", label: "Tiền thuế", width: "96px" },
      { key: "total", label: "Thành tiền sau thuế", width: "120px" },
    ]
    const headHtml = headers
      .map((h) => `<th style="border:1px solid #ddd;padding:8px;font-size:12px;width:${h.width}">${h.label}</th>`)
      .join("")
    const rows = data.items
      .map(
        (it: any) => `
      <tr>
        <td style="border:1px solid #ddd;padding:8px;text-align:center;font-size:12px">${it.no}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:center;font-size:12px">${it.itemCode}</td>
        <td style="border:1px solid #ddd;padding:8px;font-size:12px">${it.description}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:center;font-size:12px">${it.unit}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:center;font-size:12px">${it.qty}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:right;font-size:12px">${it.unitPrice}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:right;font-size:12px">${it.amount}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:center;font-size:12px">${it.vatRate}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:right;font-size:12px">${it.vatAmount}</td>
        <td style="border:1px solid #ddd;padding:8px;text-align:right;font-size:12px">${it.total}</td>
      </tr>
    `
      )
      .join("")
    return `
<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"/>
<style>
 body{font-family:Arial,sans-serif;color:#333}
 .wrap{max-width:1200px;margin:0 auto}
 .row{display:flex;justify-content:space-between;align-items:flex-start}
 .box{border:1px solid #e5e7eb;border-radius:8px;padding:16px}
 .muted{color:#6b7280}
 h1{font-size:22px;margin:0 0 6px}
 table{border-collapse:collapse;width:100%}
 th,td{border:1px solid #e5e7eb;padding:8px}
 .right{text-align:right}
 .center{text-align:center}
 .sum{background:#f9fafb;font-weight:600}
</style>
</head>
<body>
  <div class="wrap">
    <div class="row" style="margin:12px 0">
      <div style="flex:1" class="box">
        <div><b>Đơn vị bán:</b> ${data.sellerInfo.name}</div>
        <div><b>Mã số thuế:</b> ${data.sellerInfo.taxCode}</div>
        <div><b>Địa chỉ:</b> ${data.sellerInfo.address}</div>
        <div><b>Điện thoại:</b> ${data.sellerInfo.phone}</div>
        <div><b>Số TK:</b> ${data.sellerInfo.accountNo} <span class="muted">(${data.sellerInfo.bankName})</span></div>
      </div>
      <div style="width:120px;text-align:right">
        <img src="https://res.cloudinary.com/de8emj0f5/image/upload/v1754452450/logo_cocgn5.png" style="width:100px;height:100px;object-fit:contain"/>
      </div>
    </div>

    <div class="box" style="text-align:center;margin:12px 0">
      <h1>${data.invoiceHeader.title}</h1>
      <div class="muted">${data.invoiceHeader.subtitle1}</div>
      <div class="muted">${data.invoiceHeader.subtitle2}</div>
      <div style="margin-top:6px">Ngày ${data.invoiceHeader.date.day} tháng ${data.invoiceHeader.date.month} năm ${data.invoiceHeader.date.year}</div>
      <div style="margin-top:6px">Mã cơ quan thuế: <b>${data.invoiceHeader.taxAuthorityCode}</b></div>
      <div style="position:relative;height:0">
        <div style="position:absolute;right:0;top:-48px;text-align:right">
          <div><b>Ký hiệu:</b> ${data.invoiceHeader.serial}</div>
          <div><b>Số:</b> ${data.invoiceHeader.invoiceNo}</div>
        </div>
      </div>
    </div>

    <div class="box" style="margin:12px 0">
      <div style="font-weight:700;margin-bottom:8px">Thông tin người mua</div>
      <div><b>Họ tên người mua hàng:</b> ${data.buyerInfo.customerName}</div>
      <div><b>Số tham chiếu:</b> ${data.buyerInfo.reference}</div>
      <div><b>Hình thức thanh toán:</b> ${data.buyerInfo.paymentMethod}</div>
    </div>

    <div class="box" style="margin:12px 0">
      <div style="font-weight:700;margin-bottom:8px">Chi tiết mặt hàng</div>
      <table>
        <thead><tr>${headHtml}</tr></thead>
        <tbody>
          ${rows}
          <tr class="sum">
            <td colspan="6" class="right">Cộng tiền hàng hóa, dịch vụ:</td>
            <td class="right">${data.totals.invoiceTotal}</td>
            <td></td>
            <td class="right">${data.totals.totalVatAmount}</td>
            <td class="right">${data.totals.finalTotal}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="row" style="margin:12px 0">
      <div class="right" style="flex:1">
        <div style="display:inline-block" class="box">
          <div class="row" style="gap:16px;align-items:center">
            <div class="muted">Tổng cộng tiền thanh toán:</div>
            <div><b>${data.totals.finalTotal}</b></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body></html>
`
  }

  const handleSendEmail = async () => {
    const email = (chosenEmail || "").trim()
    if (!email || !email.includes("@")) {
      alert("Vui lòng chọn hoặc nhập địa chỉ email hợp lệ trước khi gửi!")
      return
    }
    try {
      const emailBodyHtml = generateInvoiceHtml(invoiceData) // UI email cũ
      const pdfHtml = generatePdfHtml(invoiceData) // PDF chi tiết

      const res = await fetch(`${apiBase}/api/Email/send-invoice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          subject: `Hóa đơn điện tử #${invoiceData.invoiceHeader.invoiceNo} từ PC BEST`,
          body: emailBodyHtml,
          pdfHtml,
        }),
      })
      if (!res.ok) throw new Error("Lỗi gửi email")
      setEmailSent(true)
      alert(`Hóa đơn đã được gửi đến ${email} kèm file PDF!`)
    } catch (err) {
      console.error(err)
      alert("Gửi email thất bại. Vui lòng thử lại.")
    }
  }

  const handleCancel = () => onCloseDialog?.()

  // ===== JSX HIỂN THỊ TRÊN DIALOG =====
  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 flex justify-center items-start">
      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1 text-sm">
              <p>
                <span className="font-semibold">Đơn vị bán:</span> PCBEST
              </p>
              <p>
                <span className="font-semibold">Mã số thuế:</span> 031####-###
              </p>
              <p>
                <span className="font-semibold">Địa chỉ:</span> 1561 đường Phạm Văn Thuận, P. Thống Nhất, Biên Hoà, Đồng Nai
              </p>
              <p>
                <span className="font-semibold">Điện thoại:</span> 1900.5301
              </p>
              <p>
                <span className="font-semibold">Số tài khoản:</span> 0769782155
                <span className="font-semibold ml-4">Ngân hàng:</span> MB BANK
              </p>
            </div>
            <Image
              src={"https://res.cloudinary.com/de8emj0f5/image/upload/v1754452450/logo_cocgn5.png"}
              alt="PC BEST Logo"
              width={100}
              height={100}
              className="ml-4 object-contain"
            />
          </div>
        </CardHeader>

        <CardContent className="p-6 border-b border-gray-200 relative text-center">
          <CardTitle className="text-2xl font-bold text-gray-800 mb-2">HÓA ĐƠN ĐIỆN TỬ</CardTitle>
          <CardDescription className="text-xs italic mb-1">(Bản thể hiện của hóa đơn điện tử)</CardDescription>
          <CardDescription className="text-xs italic mb-4">(Electronic invoice display)</CardDescription>
          <div className="flex justify-center items-center text-sm mb-2">
            {`Ngày ${invoiceData.invoiceHeader.date.day} tháng ${invoiceData.invoiceHeader.date.month} năm ${invoiceData.invoiceHeader.date.year}`}
          </div>
          <p className="text-sm mb-4">
            <span className="mr-1">Mã của cơ quan thuế:</span>
            <span className="font-semibold">M1-##-#####-#########</span>
          </p>
          <div className="absolute right-6 top-6 text-xs text-gray-700 flex flex-col items-end">
            <div className="flex gap-2">
              <span className="font-semibold">Ký hiệu:</span>
              <span>PCB-2025</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Số:</span>
              <span>{invoiceData.invoiceHeader.invoiceNo || "..."}</span>
            </div>
          </div>
        </CardContent>

        <CardContent className="p-6 border-b border-gray-200 text-sm">
          <h3 className="font-bold text-lg mb-4">Thông tin người mua</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            <p>
              <span className="font-semibold">Họ tên người mua hàng:</span> {ordersName || ""}
            </p>
            <p>
              <span className="font-semibold">Số tham chiếu:</span> {`PCB${ordersId}`}
            </p>
            <p>
              <span className="font-semibold">Hình thức thanh toán:</span> TM/CK
            </p>
            <p>
              <span className="font-semibold">Thuế suất áp dụng:</span> 10%
            </p>
          </div>
        </CardContent>

        <CardContent className="p-6 overflow-x-auto">
          <h3 className="font-bold text-lg mb-4">Chi tiết mặt hàng</h3>
          <Table className="w-full text-xs border border-gray-300">
            <TableHeader>
              <TableRow className="bg-gray-50">
                {[
                  "STT",
                  "Mã hàng hóa",
                  "Tên hàng hóa, dịch vụ",
                  "ĐVT",
                  "SL",
                  "Đơn giá",
                  "Thành tiền",
                  "Thuế suất",
                  "Tiền thuế",
                  "Thành tiền sau thuế",
                ].map((h, i) => (
                  <TableHead key={i} className="border border-gray-300 p-2 text-center">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableItems.map((it) => (
                <TableRow key={it.no} className="h-10">
                  <TableCell className="border border-gray-300 p-2 text-center">{it.no}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-center">{it.itemCode}</TableCell>
                  <TableCell className="border border-gray-300 p-2">{it.description}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-center">{it.unit}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-center">{it.qty}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-right">{it.unitPrice}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-right">{it.amount}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-center">{it.vatRate}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-right">{it.vatAmount}</TableCell>
                  <TableCell className="border border-gray-300 p-2 text-right">{it.total}</TableCell>
                </TableRow>
              ))}
              <TableRow className="font-semibold bg-gray-50">
                <TableCell colSpan={6} className="border border-gray-300 p-2 text-right">
                  Cộng tiền hàng hóa, dịch vụ:
                </TableCell>
                <TableCell className="border border-gray-300 p-2 text-right">{VND(computed.sub)}</TableCell>
                <TableCell className="border border-gray-300 p-2 text-center"></TableCell>
                <TableCell className="border border-gray-300 p-2 text-right">{VND(computed.vat)}</TableCell>
                <TableCell className="border border-gray-300 p-2 text-right">{VND(computed.total)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>

        <CardFooter className="flex flex-col gap-4 p-6 border-t border-gray-200">
          {/* Tổng cộng */}
          <div className="flex justify-end w-full text-sm font-semibold text-gray-700">
            <div className="flex items-center w-full sm:w-96">
              <span className="w-48 text-right mr-4">Tổng cộng tiền thanh toán:</span>
              <div className="flex-1 bg-gray-100 rounded-md border border-gray-200 text-right p-2">
                {VND(computed.total)}
              </div>
            </div>
          </div>

          {/* Chọn nơi gửi email */}
          <div className="mt-2 w-full sm:w-[640px] mx-auto">
            <div className="text-sm font-semibold mb-2">Gửi hóa đơn đến:</div>

            <div className="space-y-3">
              {/* Option 1: Email tài khoản */}
              <label className="flex items-center gap-3 p-3 border rounded-md">
                <input
                  type="radio"
                  name="sendto"
                  className="accent-blue-600"
                  checked={sendMode === "user"}
                  onChange={() => setSendMode("user")}
                />
                <div className="flex-1">
                  <div className="font-medium">Email tài khoản</div>
                  <div className="text-sm text-gray-600">
                    {userEmail ? (
                      <span className="font-mono">{userEmail}</span>
                    ) : (
                      <span className="text-yellow-700">
                        Không tìm thấy email tài khoản trong trình duyệt
                      </span>
                    )}
                  </div>
                </div>
              </label>

              {/* Option 2: Nhập email khác */}
              <label className="flex items-center gap-3 p-3 border rounded-md">
                <input
                  type="radio"
                  name="sendto"
                  className="accent-blue-600"
                  checked={sendMode === "custom"}
                  onChange={() => setSendMode("custom")}
                />
                <div className="flex-1">
                  <div className="font-medium">Email khác</div>
                  <Input
                    type="email"
                    placeholder="example@email.com"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    disabled={sendMode !== "custom"}
                    className="mt-2"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center justify-center w-full">
            <Button
              onClick={handleSendEmail}
              disabled={emailSent}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors w-full sm:w-auto"
            >
              {emailSent ? "Đã gửi Email" : "Gửi hóa đơn qua Email"}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-100 font-medium py-2 px-6 rounded-md transition-colors w-full sm:w-auto"
            >
              Hủy
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
