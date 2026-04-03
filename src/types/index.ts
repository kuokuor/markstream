export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  status: 'sending' | 'sent' | 'streaming' | 'completed' | 'error'
  type?: 'text' | 'card'
  cardData?: {
    title: string
    requestParams?: any
    responseResult?: any
  }
}

export interface ChatState {
  messages: Message[]
  isStreaming: boolean
  currentMessageId: string | null
}

export interface StreamResponse {
  id: string
  content: string
  done: boolean
}
