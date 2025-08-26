"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Bot,
  Settings,
  MessageSquare,
  Brain,
  Zap,
  Globe,
  Save,
  TestTube,
  Home,
  ChevronRight,
  Plus,
  Trash2,
  Edit,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface ChatbotConfig {
  name: string
  description: string
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  welcomeMessage: string
  fallbackMessage: string
  isActive: boolean
  language: string
  responseTime: number
  knowledgeBase: string[]
  intents: Intent[]
}

interface Intent {
  id: string
  name: string
  examples: string[]
  response: string
  isActive: boolean
}

const mockIntents: Intent[] = [
  {
    id: "1",
    name: "Chào hỏi",
    examples: ["xin chào", "hello", "hi", "chào bạn"],
    response:
      "Xin chào! Tôi là trợ lý AI của PCBEST. Tôi có thể giúp bạn tìm hiểu về sản phẩm, đặt hàng, hoặc giải đáp thắc mắc. Bạn cần hỗ trợ gì?",
    isActive: true,
  },
  {
    id: "2",
    name: "Hỏi về sản phẩm",
    examples: ["laptop có gì", "pc gaming", "cấu hình máy tính", "giá laptop"],
    response:
      "Chúng tôi có nhiều dòng sản phẩm: Laptop Gaming, PC Gaming, Linh kiện máy tính. Bạn quan tâm đến loại sản phẩm nào? Tôi sẽ tư vấn chi tiết cho bạn.",
    isActive: true,
  },
  {
    id: "3",
    name: "Hỏi về giá cả",
    examples: ["giá bao nhiêu", "chi phí", "bảng giá", "khuyến mãi"],
    response:
      "Giá sản phẩm của chúng tôi rất cạnh tranh. Hiện tại có nhiều chương trình khuyến mãi hấp dẫn. Bạn có thể cho tôi biết sản phẩm cụ thể để tôi báo giá chính xác nhất.",
    isActive: true,
  },
]

export function AIChatbotConfigContent() {
  const [config, setConfig] = useState<ChatbotConfig>({
    name: "PCBEST Assistant",
    description: "Trợ lý AI chuyên về máy tính và linh kiện",
    model: "gpt-4",
    temperature: 0.7,
    maxTokens: 1000,
    systemPrompt:
      "Bạn là trợ lý AI của cửa hàng máy tính PCBEST. Hãy trả lời một cách thân thiện, chuyên nghiệp và hữu ích về các sản phẩm máy tính, laptop, linh kiện và dịch vụ của cửa hàng.",
    welcomeMessage:
      "Xin chào! Tôi là trợ lý AI của PCBEST. Tôi có thể giúp bạn tìm hiểu về sản phẩm và dịch vụ. Bạn cần hỗ trợ gì?",
    fallbackMessage:
      "Xin lỗi, tôi không hiểu câu hỏi của bạn. Bạn có thể diễn đạt lại hoặc liên hệ với nhân viên hỗ trợ để được giúp đỡ tốt hơn.",
    isActive: true,
    language: "vi",
    responseTime: 2000,
    knowledgeBase: ["Sản phẩm", "Giá cả", "Khuyến mãi", "Bảo hành", "Vận chuyển"],
    intents: mockIntents,
  })

  const [intents, setIntents] = useState<Intent[]>(mockIntents)
  const [isTestModalOpen, setIsTestModalOpen] = useState(false)
  const [isIntentModalOpen, setIsIntentModalOpen] = useState(false)
  const [editingIntent, setEditingIntent] = useState<Intent | null>(null)
  const [testMessage, setTestMessage] = useState("")
  const [testResponse, setTestResponse] = useState("")

  const [newIntent, setNewIntent] = useState<Omit<Intent, "id">>({
    name: "",
    examples: [""],
    response: "",
    isActive: true,
  })

  const handleSaveConfig = () => {
    toast({
      title: "Cấu hình đã được lưu",
      description: "Chatbot AI đã được cập nhật với cấu hình mới",
    })
  }

  const handleTestChatbot = () => {
    if (!testMessage.trim()) return

    // Simulate AI response
    setTimeout(() => {
      setTestResponse(
        "Đây là phản hồi mẫu từ chatbot AI. Trong thực tế, đây sẽ là phản hồi từ mô hình AI được cấu hình.",
      )
    }, config.responseTime)
  }

  const handleAddIntent = () => {
    const intent: Intent = {
      id: Date.now().toString(),
      ...newIntent,
    }
    setIntents([...intents, intent])
    setNewIntent({
      name: "",
      examples: [""],
      response: "",
      isActive: true,
    })
    setIsIntentModalOpen(false)
    toast({
      title: "Intent đã được thêm",
      description: "Intent mới đã được thêm vào cấu hình chatbot",
    })
  }

  const handleEditIntent = (intent: Intent) => {
    setEditingIntent(intent)
    setNewIntent({
      name: intent.name,
      examples: intent.examples,
      response: intent.response,
      isActive: intent.isActive,
    })
    setIsIntentModalOpen(true)
  }

  const handleUpdateIntent = () => {
    if (!editingIntent) return

    const updatedIntents = intents.map((intent) =>
      intent.id === editingIntent.id ? { ...intent, ...newIntent } : intent,
    )
    setIntents(updatedIntents)
    setEditingIntent(null)
    setNewIntent({
      name: "",
      examples: [""],
      response: "",
      isActive: true,
    })
    setIsIntentModalOpen(false)
    toast({
      title: "Intent đã được cập nhật",
      description: "Thông tin intent đã được lưu thành công",
    })
  }

  const handleDeleteIntent = (intentId: string) => {
    setIntents(intents.filter((intent) => intent.id !== intentId))
    toast({
      title: "Intent đã được xóa",
      description: "Intent đã được xóa khỏi cấu hình chatbot",
    })
  }

  return (
    <div className="flex flex-1 flex-col min-h-screen">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 px-6 bg-white">
        <div className="flex flex-1 items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Cấu hình AI Chatbot</h1>
            <p className="text-sm text-gray-500">Thiết lập và tùy chỉnh trợ lý AI cho website</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTestModalOpen(true)}>
              <TestTube className="w-4 h-4 mr-2" />
              Test Chatbot
            </Button>
            <Button onClick={handleSaveConfig}>
              <Save className="w-4 h-4 mr-2" />
              Lưu cấu hình
            </Button>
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
            <span>AI Chatbot</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Cấu hình</span>
          </div>

          {/* Status Card */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Bot className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{config.name}</h3>
                    <p className="text-gray-600">{config.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={config.isActive ? "default" : "secondary"}>
                    {config.isActive ? "Đang hoạt động" : "Tạm dừng"}
                  </Badge>
                  <Switch
                    checked={config.isActive}
                    onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, isActive: checked }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configuration Tabs */}
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">Cài đặt chung</TabsTrigger>
              <TabsTrigger value="model">Mô hình AI</TabsTrigger>
              <TabsTrigger value="intents">Intents</TabsTrigger>
              <TabsTrigger value="knowledge">Kiến thức</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Thông tin cơ bản
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bot-name">Tên Chatbot</Label>
                      <Input
                        id="bot-name"
                        value={config.name}
                        onChange={(e) => setConfig((prev) => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="language">Ngôn ngữ</Label>
                      <Select
                        value={config.language}
                        onValueChange={(value) => setConfig((prev) => ({ ...prev, language: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vi">Tiếng Việt</SelectItem>
                          <SelectItem value="en">English</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Mô tả</Label>
                    <Input
                      id="description"
                      value={config.description}
                      onChange={(e) => setConfig((prev) => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="welcome-message">Tin nhắn chào mừng</Label>
                    <Textarea
                      id="welcome-message"
                      value={config.welcomeMessage}
                      onChange={(e) => setConfig((prev) => ({ ...prev, welcomeMessage: e.target.value }))}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fallback-message">Tin nhắn mặc định</Label>
                    <Textarea
                      id="fallback-message"
                      value={config.fallbackMessage}
                      onChange={(e) => setConfig((prev) => ({ ...prev, fallbackMessage: e.target.value }))}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="model" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    Cấu hình Mô hình AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="model">Mô hình AI</Label>
                      <Select
                        value={config.model}
                        onValueChange={(value) => setConfig((prev) => ({ ...prev, model: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gpt-4">GPT-4</SelectItem>
                          <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                          <SelectItem value="claude-3">Claude 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max-tokens">Số token tối đa</Label>
                      <Input
                        id="max-tokens"
                        type="number"
                        min="100"
                        max="4000"
                        value={config.maxTokens}
                        onChange={(e) => setConfig((prev) => ({ ...prev, maxTokens: Number.parseInt(e.target.value) }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="temperature">Temperature: {config.temperature}</Label>
                    <input
                      id="temperature"
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={config.temperature}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, temperature: Number.parseFloat(e.target.value) }))
                      }
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Chính xác</span>
                      <span>Sáng tạo</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="system-prompt">System Prompt</Label>
                    <Textarea
                      id="system-prompt"
                      value={config.systemPrompt}
                      onChange={(e) => setConfig((prev) => ({ ...prev, systemPrompt: e.target.value }))}
                      rows={4}
                      placeholder="Nhập hướng dẫn cho AI về cách trả lời..."
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="intents" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5" />
                      Quản lý Intents
                    </CardTitle>
                    <Button onClick={() => setIsIntentModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm Intent
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {intents.map((intent) => (
                      <div key={intent.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{intent.name}</h4>
                            <Badge variant={intent.isActive ? "default" : "secondary"}>
                              {intent.isActive ? "Hoạt động" : "Tạm dừng"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditIntent(intent)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDeleteIntent(intent.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          <strong>Ví dụ:</strong> {intent.examples.join(", ")}
                        </div>
                        <div className="text-sm text-gray-800">
                          <strong>Phản hồi:</strong> {intent.response}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="knowledge" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Cơ sở Kiến thức
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {config.knowledgeBase.map((topic, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="font-medium">{topic}</span>
                        <Switch defaultChecked />
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full bg-transparent">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm chủ đề kiến thức
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Test Chatbot Modal */}
      <Dialog open={isTestModalOpen} onOpenChange={setIsTestModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5 text-blue-600" />
              Test AI Chatbot
            </DialogTitle>
            <DialogDescription>Kiểm tra phản hồi của chatbot với cấu hình hiện tại</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="test-message">Tin nhắn test</Label>
              <Textarea
                id="test-message"
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                placeholder="Nhập tin nhắn để test chatbot..."
                rows={3}
              />
            </div>

            {testResponse && (
              <div className="space-y-2">
                <Label>Phản hồi từ Chatbot</Label>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800">{testResponse}</p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTestModalOpen(false)}>
              Đóng
            </Button>
            <Button onClick={handleTestChatbot} disabled={!testMessage.trim()}>
              <Zap className="w-4 h-4 mr-2" />
              Test
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Intent Modal */}
      <Dialog open={isIntentModalOpen} onOpenChange={setIsIntentModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              {editingIntent ? "Chỉnh sửa Intent" : "Thêm Intent mới"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="intent-name">Tên Intent</Label>
              <Input
                id="intent-name"
                value={newIntent.name}
                onChange={(e) => setNewIntent((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ví dụ: Chào hỏi, Hỏi về sản phẩm..."
              />
            </div>

            <div className="space-y-2">
              <Label>Ví dụ câu hỏi</Label>
              {newIntent.examples.map((example, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={example}
                    onChange={(e) => {
                      const updatedExamples = [...newIntent.examples]
                      updatedExamples[index] = e.target.value
                      setNewIntent((prev) => ({ ...prev, examples: updatedExamples }))
                    }}
                    placeholder="Nhập ví dụ câu hỏi..."
                  />
                  {newIntent.examples.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updatedExamples = newIntent.examples.filter((_, i) => i !== index)
                        setNewIntent((prev) => ({ ...prev, examples: updatedExamples }))
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNewIntent((prev) => ({ ...prev, examples: [...prev.examples, ""] }))}
              >
                <Plus className="w-4 h-4 mr-2" />
                Thêm ví dụ
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="intent-response">Phản hồi</Label>
              <Textarea
                id="intent-response"
                value={newIntent.response}
                onChange={(e) => setNewIntent((prev) => ({ ...prev, response: e.target.value }))}
                placeholder="Nhập phản hồi cho intent này..."
                rows={4}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="intent-active">Kích hoạt Intent</Label>
              <Switch
                id="intent-active"
                checked={newIntent.isActive}
                onCheckedChange={(checked) => setNewIntent((prev) => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsIntentModalOpen(false)
                setEditingIntent(null)
                setNewIntent({
                  name: "",
                  examples: [""],
                  response: "",
                  isActive: true,
                })
              }}
            >
              Hủy
            </Button>
            <Button onClick={editingIntent ? handleUpdateIntent : handleAddIntent}>
              {editingIntent ? "Cập nhật" : "Thêm Intent"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
