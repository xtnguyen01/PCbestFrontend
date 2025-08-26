"use client"

import type React from "react"

import { AdminDashboard } from "./admin-dashboard"

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  return <AdminDashboard>{children}</AdminDashboard>
}
