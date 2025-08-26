"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Package,
  ShoppingCart,
  Users,
  Tag,
  Warehouse,
  Truck,
  Megaphone,
  MessageSquare,
  Shield,
  Building2,
  RefreshCw,
  CreditCard,
  FileText,
  Bot,
  Home,
  ChevronRight,
  ChevronLeft,
  User,
  Settings,
  LogOut,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const menuItems = [
  {
    title: "Dashboard",
    icon: Home,
    url: "/admin/dashboard",
  },
  {
    title: "Sản phẩm",
    icon: Package,
    items: [
      { title: "CRUD", url: "/admin/products/crud" },
      { title: "Loại sản phẩm", url: "/admin/products/categories" },
    ],
  },
  {
    title: "Đơn hàng",
    icon: ShoppingCart,
    url: "/admin/orders",
  },
  {
    title: "Hóa đơn",
    icon: FileText,
    url: "/admin/invoices",
  },
  {
    title: "Khách hàng",
    icon: Users,
    url: "/admin/customers",
  },
  {
    title: "Kho hàng",
    icon: Warehouse,
    url: "/admin/inventory",
  },
  {
    title: "Hỗ trợ",
    icon: MessageSquare,
    url: "/admin/support",
  },
  {
    title: "Phân quyền",
    icon: Shield,
    url: "/admin/permissions",
  },
  {
    title: "Nhà cung cấp",
    icon: Building2,
    url: "/admin/suppliers",
  },
  {
    title: "Thanh toán",
    icon: CreditCard,
    url: "/admin/payments",
  },
  {
    title: "Khuyến mãi",
    icon: Tag,
    url: "/admin/promotions",
  },
  {
    title: "Vận chuyển",
    icon: Truck,
    url: "/admin/shipping",
  },
  {
    title: "Marketing",
    icon: Megaphone,
    items: [
      { title: "Chiến dịch", url: "/admin/marketing/marketingmanagement" },
      { title: "Banner", url: "/admin/marketing/banners" },
    ],
  },
  {
    title: "AI Chatbot",
    icon: Bot,
    items: [
      { title: "Cấu hình", url: "/admin/ai/chatbot" },
      { title: "Lịch sử", url: "/admin/ai/history" },
    ],
  },
]

interface AppSidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const [openItems, setOpenItems] = useState<string[]>([])
  const pathname = usePathname()

  const toggleItem = (title: string) => {
    if (collapsed) return
    setOpenItems((prev) => (prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]))
  }

  const isActive = (url: string) => {
    return pathname === url
  }

  const isParentActive = (items: { url: string }[]) => {
    return items.some((item) => pathname === item.url)
  }

  return (
    <TooltipProvider>
      <div
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-10 flex flex-col ${collapsed ? "w-16" : "w-64"
          }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <a href="/admin/dashboard" className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <BarChart3 className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-semibold text-gray-900">PCBEST</span>
                <span className="text-xs text-gray-500">Admin Panel</span>
              </div>
            )}
          </a>
          <Button variant="ghost" size="sm" onClick={onToggle} className="h-8 w-8 p-0">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto py-2">
          <nav className="space-y-1 px-2">
            {menuItems.map((item) => (
              <div key={item.title}>
                {item.items ? (
                  <Collapsible
                    open={openItems.includes(item.title) && !collapsed}
                    onOpenChange={() => toggleItem(item.title)}
                  >
                    <CollapsibleTrigger asChild>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            className={`w-full justify-start gap-3 px-3 py-1.5 h-9 text-gray-700 hover:bg-gray-100 hover:text-gray-900 ${collapsed ? "px-0 justify-center" : ""
                              } ${isParentActive(item.items) ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600" : ""
                              }`}
                            onClick={() => !collapsed && toggleItem(item.title)}
                          >
                            <item.icon className="h-4 w-4 flex-shrink-0" />
                            {!collapsed && (
                              <>
                                <span className="flex-1 text-left">{item.title}</span>
                                <ChevronRight
                                  className={`h-4 w-4 transition-transform ${openItems.includes(item.title) ? "rotate-90" : ""
                                    }`}
                                />
                              </>
                            )}
                          </Button>
                        </TooltipTrigger>
                        {collapsed && (
                          <TooltipContent side="right">
                            <p>{item.title}</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </CollapsibleTrigger>
                    {!collapsed && (
                      <CollapsibleContent className="space-y-1">
                        {item.items.map((subItem) => (
                          <Button
                            key={subItem.title}
                            variant="ghost"
                            className={`w-full justify-start gap-3 px-6 py-2 h-9 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 ${isActive(subItem.url) ? "bg-blue-50 text-blue-700 font-medium" : ""
                              }`}
                            asChild
                          >
                            <a href={subItem.url}>
                              <span>{subItem.title}</span>
                            </a>
                          </Button>
                        ))}
                      </CollapsibleContent>
                    )}
                  </Collapsible>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        className={`w-full justify-start gap-3 px-3 py-1.5 h-9 text-gray-700 hover:bg-gray-100 hover:text-gray-900 ${collapsed ? "px-0 justify-center" : ""
                          } ${isActive(item.url) ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600 font-medium" : ""
                          }`}
                        asChild
                      >
                        <a href={item.url}>
                          <item.icon className="h-4 w-4 flex-shrink-0" />
                          {!collapsed && <span>{item.title}</span>}
                        </a>
                      </Button>
                    </TooltipTrigger>
                    {collapsed && (
                      <TooltipContent side="right">
                        <p>{item.title}</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={`w-full h-auto p-0 ${collapsed ? "justify-center" : "justify-start"}`}>
                <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Admin User Avatar" />
                    <AvatarFallback>AD</AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-medium text-gray-900">Admin User</span>
                      <span className="text-xs text-gray-500">admin@pcbest.com</span>
                    </div>
                  )}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="leading-3 mx-0 my-0 px-0 w-60 h-auto" align="end" forceMount>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="flex items-center gap-3 px-3 py-2 text-gray-700 hover:!bg-gray-200 hover:text-gray-900 cursor-pointer mx-[5px]">
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </TooltipProvider>
  )
}
