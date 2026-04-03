<template>
  <div class="chat-window">
    <div class="chat-header">
      <h2>AI智能助手</h2>
      <el-button type="primary" size="small" @click="handleClear" :disabled="messages.length === 0"
        >清空对话</el-button
      >
    </div>
    <div ref="messagesContainer" class="messages-container">
      <MessageItem v-for="message in messages" :key="message.id" :message="message" />
    </div>
    <div class="input-area">
      <el-input
        v-model="inputMessage"
        placeholder="输入消息..."
        @keyup.enter="handleSend"
        :disabled="isStreaming"
        type="textarea"
        :rows="2"
        resize="none"
      />
      <div class="input-actions">
        <el-button
          type="primary"
          @click="handleSend"
          :loading="isStreaming"
          :disabled="!inputMessage.trim() || isStreaming"
          >发送</el-button
        ><el-button v-if="isStreaming" type="danger" @click="handleStop">停止</el-button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useChatStore } from '../../stores/chat'
import apiService from '../../services/api'
import MessageItem from './MessageItem.vue'

const chatStore = useChatStore()
const messages = computed(() => chatStore.messages)
const isStreaming = computed(() => chatStore.isStreaming)
const inputMessage = ref('')
const messagesContainer = ref<HTMLElement | null>(null)
let abortController: (() => void) | null = null

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const handleSend = async () => {
  const message = inputMessage.value.trim()
  if (!message || isStreaming.value) return

  chatStore.addUserMessage(message)
  inputMessage.value = ''

  await scrollToBottom()

  const assistantMessage = chatStore.addAssistantMessage()
  chatStore.setStreaming(true)

  try {
    abortController = apiService.streamMessage(
      message,
      chunk => {
        chatStore.updateAssistantMessage(assistantMessage.id, assistantMessage.content + chunk)
        scrollToBottom()
      },
      () => {
        chatStore.updateAssistantMessage(assistantMessage.id, assistantMessage.content, 'completed')
        chatStore.setStreaming(false)
        abortController = null
        scrollToBottom()
      },
      error => {
        console.error('流式响应错误:', error)
        chatStore.updateAssistantMessage(assistantMessage.id, '发生错误，请稍后重试', 'error')
        chatStore.setStreaming(false)
        abortController = null
      }
    )
  } catch (error) {
    console.error('发送消息失败:', error)
    chatStore.updateAssistantMessage(assistantMessage.id, '发送失败，请稍后重试', 'error')
    chatStore.setStreaming(false)
  }
}

const handleStop = () => {
  if (abortController) {
    abortController()
    abortController = null
    if (chatStore.currentMessageId) {
      chatStore.updateAssistantMessage(
        chatStore.currentMessageId,
        messages.value[messages.value.length - 1].content,
        'completed'
      )
    }
    chatStore.setStreaming(false)
  }
}

const handleClear = () => {
  chatStore.clearMessages()
}

watch(
  messages,
  () => {
    scrollToBottom()
  },
  { deep: true }
)
</script>
<style scoped>
.chat-window {
  display: flex;
  flex-direction: column;
  width: 800px;
  height: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
  background-color: #fafafa;
}

.chat-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.messages-container {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #f9f9f9;
}

.input-area {
  padding: 16px 20px;
  border-top: 1px solid #ebeef5;
  background-color: white;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
}

:deep(.el-textarea__inner) {
  font-size: 14px;
  line-height: 1.5;
  border-radius: 4px;
}

:deep(.el-textarea__inner:focus) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}
</style>
