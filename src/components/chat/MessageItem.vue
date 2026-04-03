<template>
  <div class="message-item" :class="message.role">
    <div class="message-avatar">{{ message.role === 'user' ? '👤' : '🤖' }}</div>
    <div class="message-content">
      <div class="message-text"><template v-if="message.role === 'assistant'"><template v-if="parsedContent.cardData"><div class="message-card"><div class="card-header" @click="toggleCard"><span class="card-title">{{ parsedContent.cardData.title }}</span><el-icon class="card-toggle"><ArrowDown :class="{ 'rotated': isCardExpanded }" /></el-icon></div><div v-if="isCardExpanded" class="card-content"><div v-if="parsedContent.cardData.requestParams" class="card-section"><div class="section-title">请求参数</div><pre class="code-block"><code>{{ JSON.stringify(parsedContent.cardData.requestParams, null, 2) }}</code></pre></div><div v-if="parsedContent.cardData.responseResult" class="card-section"><div class="section-title">响应结果</div><pre class="code-block"><code>{{ JSON.stringify(parsedContent.cardData.responseResult, null, 2) }}</code></pre></div></div></div></template><MarkdownRender
            :custom-id="`message-${message.id}`"
            :nodes="nodes"
            :final="final"
          /></template><span v-else>{{ message.content }}</span></div>
      <div class="message-time">{{ formatTime(message.timestamp) }}</div>
      <div v-if="message.status === 'streaming'" class="message-status">
        <el-icon class="is-loading"><Loading /></el-icon>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Loading, ArrowDown } from '@element-plus/icons-vue'
import MarkdownRender, {
  getMarkdown,
  parseMarkdownToStructure,
  MarkdownCodeBlockNode,
  setCustomComponents,
} from 'markstream-vue'
import 'markstream-vue/index.css'
import type { Message } from '../../types'

const props = defineProps<{
  message: Message
}>()

const isCardExpanded = ref(false)

const toggleCard = () => {
  isCardExpanded.value = !isCardExpanded.value
}

onMounted(() => {
  setCustomComponents({
    code_block: MarkdownCodeBlockNode,
  })
})

const final = computed(() => props.message.status === 'completed')
const md = getMarkdown('chat-message')

const parseContent = () => {
  const content = props.message.content
  const cardRegex = /<card>(.*?)<\/card>/s
  
  const match = content.match(cardRegex)
  let cardData = null
  let textContent = content
  
  if (match) {
    try {
      cardData = JSON.parse(match[1])
      textContent = content.replace(cardRegex, '')
    } catch (error) {
      console.error('解析卡片数据失败:', error)
    }
  }
  
  return {
    textContent,
    cardData
  }
}

const parsedContent = computed(() => parseContent())

const nodes = computed(() =>
  parseMarkdownToStructure(parsedContent.value.textContent, md, { final: final.value })
)

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
<style scoped>
.message-item {
  display: flex;
  margin-bottom: 16px;
  animation: fadeIn 0.3s ease-in;
}

.message-item.user {
  flex-direction: row-reverse;
}

.message-avatar {
  font-size: 24px;
  margin: 0 12px;
  flex-shrink: 0;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
}

.message-item.user .message-content {
  background-color: #000000;
  color: white;
  border-bottom-right-radius: 4px;
}

.message-item.assistant .message-content {
  background-color: transparent;
  color: #303133;
  border-bottom-left-radius: 4px;
}

.message-text {
  line-height: 1.5;
  word-break: break-word;
  text-align: left;
}

.message-time {
  font-size: 12px;
  opacity: 0.6;
  margin-top: 4px;
  text-align: right;
}

.message-status {
  position: absolute;
  right: 8px;
  bottom: 8px;
  font-size: 12px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-card {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  margin: 8px 0;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #ffffff;
  cursor: pointer;
  border-bottom: 1px solid #e4e7ed;
}

.card-title {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.card-toggle {
  font-size: 16px;
  color: #909399;
  transition: transform 0.3s ease;
}

.card-toggle .rotated {
  transform: rotate(180deg);
}

.card-content {
  padding: 16px;
}

.card-section {
  margin-bottom: 16px;
}

.card-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 8px;
}

.code-block {
  background: #1e1e1e;
  border-radius: 6px;
  padding: 12px;
  overflow-x: auto;
  margin: 0;
}

.code-block code {
  font-family: 'Consolas', 'Monaco', 'Andale Mono', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.5;
  color: #d4d4d4;
  white-space: pre;
  background: transparent;
  display: block;
}</style>
