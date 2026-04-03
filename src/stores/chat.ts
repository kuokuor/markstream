import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Message } from '../types'

export const useChatStore = defineStore('chat', () => {
  const messages = ref<Message[]>([])
  const isStreaming = ref(false)
  const currentMessageId = ref<string | null>(null)

  const addUserMessage = (content: string) => {
    const message: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role: 'user',
      content,
      timestamp: Date.now(),
      status: 'sent',
    }
    messages.value.push(message)
    return message
  }

  const addAssistantMessage = (
    content: string = '',
    status: Message['status'] = 'streaming',
    type: Message['type'] = 'text',
    cardData?: Message['cardData']
  ) => {
    const message: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role: 'assistant',
      content,
      timestamp: Date.now(),
      status,
      type,
      cardData,
    }
    messages.value.push(message)
    currentMessageId.value = message.id
    return message
  }

  const updateAssistantMessage = (
    messageId: string,
    content: string,
    status: Message['status'] = 'streaming'
  ) => {
    const index = messages.value.findIndex(msg => msg.id === messageId)
    if (index !== -1) {
      messages.value[index].content = content
      messages.value[index].status = status
    }
  }

  const clearMessages = () => {
    messages.value = []
    currentMessageId.value = null
  }

  const setStreaming = (streaming: boolean) => {
    isStreaming.value = streaming
    if (!streaming) {
      currentMessageId.value = null
    }
  }

  return {
    messages,
    isStreaming,
    currentMessageId,
    addUserMessage,
    addAssistantMessage,
    updateAssistantMessage,
    clearMessages,
    setStreaming,
  }
})
