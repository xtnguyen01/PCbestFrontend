import type { Metadata } from "next"
import "../admin/globals.css"
import AdminGuard from "@/components/AdminGuard" // ✅ Kiểm tra quyền truy cập

export const metadata: Metadata = {
  title: "PCBEST Admin Panel",
  description: "Hệ thống quản trị PCBEST",
}

export default function AdminLayout({
  children,
}: { 
  children: React.ReactNode
}) {
  return <AdminGuard> {children}</AdminGuard>
  // return <>{children}</>
}
