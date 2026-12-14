export type ChatViewer = 'customer' | 'admin'

export type ChatConversation = {
  id: string
  subject: string
  status: string
  lastMessageAt: string | number
  userName?: string | null
  userEmail?: string | null
}

export type ChatMessage = {
  id: string
  conversationId: string
  senderId: string
  body: string
  readAt: string | number | null
  createdAt: string | number
}
