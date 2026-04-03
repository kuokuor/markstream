import axios from 'axios'

const API_BASE_URL = '/api'

const mockResponses = [
  {
    question: '你好',
    answer: '你好！我是一个AI智能助手，很高兴为你服务。有什么我可以帮助你的吗？',
  },
  {
    question: '今天天气怎么样',
    answer:
      '根据最新的天气预报，今天天气晴朗，温度适宜，非常适合户外活动。建议出门时做好防晒措施。',
  },
  {
    question: '什么是人工智能',
    answer:
      '人工智能（AI）是计算机科学的一个分支，旨在创建能够执行通常需要人类智能的任务的机器。这些任务包括学习、推理、解决问题、感知和语言理解等。AI技术正在改变我们的生活和工作方式，从智能助手到自动驾驶汽车，应用范围非常广泛。',
  },
  {
    question: '如何学习编程',
    answer:
      '学习编程需要耐心和实践。首先选择一门适合初学者的编程语言，如Python或JavaScript。然后通过在线课程、书籍和实践项目来学习基础知识。最重要的是多写代码，解决实际问题，并参与开源项目。坚持练习，你会逐渐掌握编程技能。',
  },
  {
    question: '推荐一些电影',
    answer:
      '当然！以下是一些值得推荐的电影：\n1. 《肖申克的救赎》- 一部关于希望和救赎的经典电影\n2. 《阿甘正传》- 讲述了一个简单善良的人的非凡人生\n3. 《星际穿越》- 一部关于爱与时空的科幻巨作\n4. 《盗梦空间》- 诺兰的经典科幻电影\n5. 《楚门的世界》- 关于现实与虚构的深刻思考\n\n这些电影涵盖了不同的类型，相信你会喜欢的！',
  },
  {
    question: '代码示例',
    answer:
      '这是一个JavaScript代码示例：\n```\nfunction greet(name) {\n  console.log(`Hello, ${name}!`);\n}\n\n// 调用函数\ngreet("World");\n```\n\n这段代码定义了一个greet函数，接受一个name参数，并在控制台打印问候消息。你可以将这段代码复制到浏览器控制台或Node.js环境中运行。',
  },
  {
    question: 'python代码',
    answer:
      '这是一个Python代码示例：\n```\ndef factorial(n):\n    if n <= 1:\n        return 1\n    else:\n        return n * factorial(n - 1)\n\n# 计算5的阶乘\nresult = factorial(5)\nprint(f\"5的阶乘是: {result}\")\n```\n\n这段代码实现了一个计算阶乘的递归函数。阶乘是一个数与所有小于它的正整数的乘积，例如5! = 5 × 4 × 3 × 2 × 1 = 120。',
  },
  {
    question: '卡片',
    answer: '这是一个卡片示例<card>{"title":"知识库检索接口","requestParams":{"query":"光伏行业2024年度深度研究报告","limit":10},"responseResult":{"success":true,"data":{"documents":15}}}</card>'
  },
]

const getMockResponse = (question: string): string => {
  const lowerQuestion = question.toLowerCase()
  const matchedResponse = mockResponses.find(item =>
    lowerQuestion.includes(item.question.toLowerCase())
  )

  if (matchedResponse) {
    return matchedResponse.answer
  }

  return `这是一个很好的问题！关于"${question}"，我可以为你提供以下信息：这是一个示例回答，在实际应用中，这里会返回基于AI模型生成的真实回答。你可以继续提问，我会尽力为你解答。`
}

export const apiService = {
  async sendMessage(message: string) {
    try {
      const response = await axios.post(`${API_BASE_URL}/chat`, { message })
      return response.data
    } catch (error) {
      console.error('发送消息失败:', error)
      throw error
    }
  },

  streamMessage(message: string, onData: (data: string) => void, onComplete: () => void, _onError: (error: Error) => void) {
    const responseText = getMockResponse(message)
    let index = 0
    let interval: any

    interval = setInterval(() => {
      if (index< responseText.length) {
        const chunk = responseText.substring(index, index + 1)
        onData(chunk)
        index++
      } else {
        clearInterval(interval)
        onComplete()
      }
    }, 30)

    return () =>clearInterval(interval)
  },

  async mockStream(message: string, onData: (data: string) => void) {
    const responseText = getMockResponse(message)
    return new Promise<void>(resolve => {
      let index = 0
      const interval = setInterval(() => {
        if (index < responseText.length) {
          const chunk = responseText.substring(index, index + 1)
          onData(chunk)
          index++
        } else {
          clearInterval(interval)
          resolve()
        }
      }, 30)
    })
  },
}

export default apiService
