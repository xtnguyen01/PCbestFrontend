"use client"

import type React from "react"

import { useState } from "react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import {
  Users,
  Shield,
  UserPlus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Settings,
  Lock,
  Unlock,
  UserCheck,
  UserX,
} from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
  status: "active" | "inactive" | "locked"
  lastLogin: string
  permissions: string[]
}

interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  userCount: number
}

const mockUsers: User[] = [
  {
    id: "1",
    name: "Nguyễn Văn Admin",
    email: "admin@pcbest.com",
    role: "Admin",
    status: "active",
    lastLogin: "2024-01-15 10:30",
    permissions: ["all"],
  },
  {
    id: "2",
    name: "Trần Thị Manager",
    email: "manager@pcbest.com",
    role: "Manager",
    status: "active",
    lastLogin: "2024-01-15 09:15",
    permissions: ["products", "orders", "customers", "inventory"],
  },
  {
    id: "3",
    name: "Lê Văn Employee",
    email: "employee@pcbest.com",
    role: "Employee",
    status: "active",
    lastLogin: "2024-01-14 16:45",
    permissions: ["products", "orders"],
  },
  {
    id: "4",
    name: "Phạm Thị Support",
    email: "support@pcbest.com",
    role: "Support",
    status: "inactive",
    lastLogin: "2024-01-10 14:20",
    permissions: ["support", "customers"],
  },
]

const mockRoles: Role[] = [
  {
    id: "1",
    name: "Admin",
    description: "Toàn quyền truy cập hệ thống",
    permissions: ["all"],
    userCount: 1,
  },
  {
    id: "2",
    name: "Manager",
    description: "Quản lý sản phẩm, đơn hàng và khách hàng",
    permissions: ["products", "orders", "customers", "inventory", "reports"],
    userCount: 1,
  },
  {
    id: "3",
    name: "Employee",
    description: "Nhân viên bán hàng",
    permissions: ["products", "orders", "customers"],
    userCount: 1,
  },
  {
    id: "4",
    name: "Support",
    description: "Hỗ trợ khách hàng",
    permissions: ["support", "customers"],
    userCount: 1,
  },
]

const allPermissions = [
  { id: "products", name: "Quản lý sản phẩm", category: "Sản phẩm" },
  { id: "orders", name: "Quản lý đơn hàng", category: "Bán hàng" },
  { id: "customers", name: "Quản lý khách hàng", category: "Khách hàng" },
  { id: "inventory", name: "Quản lý kho hàng", category: "Kho hàng" },
  { id: "invoices", name: "Quản lý hóa đơn", category: "Tài chính" },
  { id: "payments", name: "Quản lý thanh toán", category: "Tài chính" },
  { id: "support", name: "Hỗ trợ khách hàng", category: "Hỗ trợ" },
  { id: "reports", name: "Báo cáo và thống kê", category: "Báo cáo" },
  { id: "settings", name: "Cài đặt hệ thống", category: "Hệ thống" },
  { id: "users", name: "Quản lý người dùng", category: "Hệ thống" },
  { id: "permissions", name: "Phân quyền", category: "Hệ thống" },
  { id: "all", name: "Toàn quyền", category: "Hệ thống" },
]

export function PermissionsManagementContent() {
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [roles, setRoles] = useState<Role[]>(mockRoles)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editingRole, setEditingRole] = useState<Role | null>(null)

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    return matchesSearch && matchesStatus && matchesRole
  })

  const handleAddUser = (userData: Partial<User>) => {
    const newUser: User = {
      id: Date.now().toString(),
      name: userData.name || "",
      email: userData.email || "",
      role: userData.role || "Employee",
      status: "active",
      lastLogin: "Chưa đăng nhập",
      permissions: userData.permissions || [],
    }
    setUsers([...users, newUser])
    setIsAddUserOpen(false)
    toast({
      title: "Thành công",
      description: "Đã thêm người dùng mới",
    })
  }

  const handleEditUser = (userData: Partial<User>) => {
    if (!editingUser) return
    const updatedUsers = users.map((user) => (user.id === editingUser.id ? { ...user, ...userData } : user))
    setUsers(updatedUsers)
    setEditingUser(null)
    toast({
      title: "Thành công",
      description: "Đã cập nhật thông tin người dùng",
    })
  }

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter((user) => user.id !== userId))
    toast({
      title: "Thành công",
      description: "Đã xóa người dùng",
    })
  }

  const handleToggleUserStatus = (userId: string) => {
    const updatedUsers = users.map((user) =>
      user.id === userId
        ? { ...user, status: user.status === "active" ? "inactive" : ("active" as "active" | "inactive" | "locked") }
        : user,
    )
    setUsers(updatedUsers)
    toast({
      title: "Thành công",
      description: "Đã cập nhật trạng thái người dùng",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Hoạt động</Badge>
      case "inactive":
        return <Badge variant="secondary">Không hoạt động</Badge>
      case "locked":
        return <Badge variant="destructive">Bị khóa</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý phân quyền</h1>
            <p className="text-sm text-gray-500">Quản lý người dùng, vai trò và quyền hạn</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 bg-gray-50">
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tổng người dùng</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.length}</div>
                <p className="text-xs text-muted-foreground">
                  {users.filter((u) => u.status === "active").length} đang hoạt động
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vai trò</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{roles.length}</div>
                <p className="text-xs text-muted-foreground">Vai trò được định nghĩa</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Hoạt động</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.filter((u) => u.status === "active").length}</div>
                <p className="text-xs text-muted-foreground">Người dùng hoạt động</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bị khóa</CardTitle>
                <UserX className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.filter((u) => u.status === "locked").length}</div>
                <p className="text-xs text-muted-foreground">Tài khoản bị khóa</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="users" className="space-y-4">
            <TabsList>
              <TabsTrigger value="users">Người dùng</TabsTrigger>
              <TabsTrigger value="roles">Vai trò</TabsTrigger>
              <TabsTrigger value="permissions">Quyền hạn</TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Danh sách người dùng</CardTitle>
                      <CardDescription>Quản lý tài khoản người dùng trong hệ thống</CardDescription>
                    </div>
                    <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <UserPlus className="h-4 w-4 mr-2" />
                          Thêm người dùng
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Thêm người dùng mới</DialogTitle>
                          <DialogDescription>Nhập thông tin để tạo tài khoản người dùng mới</DialogDescription>
                        </DialogHeader>
                        <UserForm onSubmit={handleAddUser} />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Filters */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Tìm kiếm theo tên hoặc email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tất cả trạng thái</SelectItem>
                        <SelectItem value="active">Hoạt động</SelectItem>
                        <SelectItem value="inactive">Không hoạt động</SelectItem>
                        <SelectItem value="locked">Bị khóa</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Vai trò" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tất cả vai trò</SelectItem>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={role.name}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Users Table */}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Người dùng</TableHead>
                        <TableHead>Vai trò</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Đăng nhập cuối</TableHead>
                        <TableHead>Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{user.role}</Badge>
                          </TableCell>
                          <TableCell>{getStatusBadge(user.status)}</TableCell>
                          <TableCell className="text-sm text-gray-500">{user.lastLogin}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditingUser(user)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleToggleUserStatus(user.id)}>
                                  {user.status === "active" ? (
                                    <>
                                      <Lock className="h-4 w-4 mr-2" />
                                      Vô hiệu hóa
                                    </>
                                  ) : (
                                    <>
                                      <Unlock className="h-4 w-4 mr-2" />
                                      Kích hoạt
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteUser(user.id)} className="text-red-600">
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
            </TabsContent>

            {/* Roles Tab */}
            <TabsContent value="roles" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Vai trò hệ thống</CardTitle>
                      <CardDescription>Quản lý các vai trò và quyền hạn</CardDescription>
                    </div>
                    <Dialog open={isAddRoleOpen} onOpenChange={setIsAddRoleOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Shield className="h-4 w-4 mr-2" />
                          Thêm vai trò
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Thêm vai trò mới</DialogTitle>
                          <DialogDescription>Tạo vai trò mới và phân quyền tương ứng</DialogDescription>
                        </DialogHeader>
                        <RoleForm
                          onSubmit={(roleData) => {
                            const newRole: Role = {
                              id: Date.now().toString(),
                              name: roleData.name || "",
                              description: roleData.description || "",
                              permissions: roleData.permissions || [],
                              userCount: 0,
                            }
                            setRoles([...roles, newRole])
                            setIsAddRoleOpen(false)
                            toast({
                              title: "Thành công",
                              description: "Đã thêm vai trò mới",
                            })
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {roles.map((role) => (
                      <Card key={role.id} className="border-2">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{role.name}</CardTitle>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditingRole(role)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Xóa
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          <CardDescription>{role.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="text-sm text-gray-500">{role.userCount} người dùng</div>
                            <div className="text-sm">
                              <strong>Quyền hạn:</strong>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {role.permissions.slice(0, 3).map((permission) => (
                                  <Badge key={permission} variant="secondary" className="text-xs">
                                    {allPermissions.find((p) => p.id === permission)?.name || permission}
                                  </Badge>
                                ))}
                                {role.permissions.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{role.permissions.length - 3} khác
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Permissions Tab */}
            <TabsContent value="permissions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Danh sách quyền hạn</CardTitle>
                  <CardDescription>Tất cả quyền hạn có sẵn trong hệ thống</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {Object.entries(
                      allPermissions.reduce(
                        (acc, permission) => {
                          if (!acc[permission.category]) {
                            acc[permission.category] = []
                          }
                          acc[permission.category].push(permission)
                          return acc
                        },
                        {} as Record<string, typeof allPermissions>,
                      ),
                    ).map(([category, permissions]) => (
                      <div key={category}>
                        <h3 className="text-lg font-semibold mb-3">{category}</h3>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {permissions.map((permission) => (
                            <Card key={permission.id} className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="font-medium">{permission.name}</div>
                                  <div className="text-sm text-gray-500">{permission.id}</div>
                                </div>
                                <Settings className="h-4 w-4 text-gray-400" />
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Edit User Dialog */}
      {editingUser && (
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Chỉnh sửa người dùng</DialogTitle>
              <DialogDescription>Cập nhật thông tin người dùng</DialogDescription>
            </DialogHeader>
            <UserForm initialData={editingUser} onSubmit={handleEditUser} />
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Role Dialog */}
      {editingRole && (
        <Dialog open={!!editingRole} onOpenChange={() => setEditingRole(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Chỉnh sửa vai trò</DialogTitle>
              <DialogDescription>Cập nhật thông tin vai trò</DialogDescription>
            </DialogHeader>
            <RoleForm
              initialData={editingRole}
              onSubmit={(roleData) => {
                const updatedRoles = roles.map((role) => (role.id === editingRole.id ? { ...role, ...roleData } : role))
                setRoles(updatedRoles)
                setEditingRole(null)
                toast({
                  title: "Thành công",
                  description: "Đã cập nhật vai trò",
                })
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

// User Form Component
function UserForm({
  initialData,
  onSubmit,
}: {
  initialData?: User
  onSubmit: (data: Partial<User>) => void
}) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    email: initialData?.email || "",
    role: initialData?.role || "Employee",
    permissions: initialData?.permissions || [],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Họ tên</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Vai trò</Label>
        <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Admin">Admin</SelectItem>
            <SelectItem value="Manager">Manager</SelectItem>
            <SelectItem value="Employee">Employee</SelectItem>
            <SelectItem value="Support">Support</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button type="submit">{initialData ? "Cập nhật" : "Thêm người dùng"}</Button>
      </DialogFooter>
    </form>
  )
}

// Role Form Component
function RoleForm({
  initialData,
  onSubmit,
}: {
  initialData?: Role
  onSubmit: (data: Partial<Role>) => void
}) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    permissions: initialData?.permissions || [],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, permissionId],
      })
    } else {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter((p) => p !== permissionId),
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="roleName">Tên vai trò</Label>
        <Input
          id="roleName"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="roleDescription">Mô tả</Label>
        <Input
          id="roleDescription"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Quyền hạn</Label>
        <div className="max-h-60 overflow-y-auto border rounded-md p-4 space-y-4">
          {Object.entries(
            allPermissions.reduce(
              (acc, permission) => {
                if (!acc[permission.category]) {
                  acc[permission.category] = []
                }
                acc[permission.category].push(permission)
                return acc
              },
              {} as Record<string, typeof allPermissions>,
            ),
          ).map(([category, permissions]) => (
            <div key={category}>
              <h4 className="font-medium mb-2">{category}</h4>
              <div className="space-y-2 ml-4">
                {permissions.map((permission) => (
                  <div key={permission.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={permission.id}
                      checked={formData.permissions.includes(permission.id)}
                      onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                    />
                    <Label htmlFor={permission.id} className="text-sm">
                      {permission.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button type="submit">{initialData ? "Cập nhật" : "Thêm vai trò"}</Button>
      </DialogFooter>
    </form>
  )
}
