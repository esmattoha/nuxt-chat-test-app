<template>
  <div class="relative max-w-3xl mx-auto flex w-full" :class="isUser ? 'justify-end' : 'justify-start'">
    <div 
      class="flex gap-4 max-w-[85%]"
      :class="isUser ? 'flex-row-reverse' : 'flex-row'"
    >
      <!-- Avatar -->
      <div 
        class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm"
        :class="isUser ? 'bg-neutral-700 text-neutral-300' : 'bg-emerald-600 text-white'"
      >
        <User v-if="isUser" class="w-5 h-5" />
        <Bot v-else class="w-5 h-5" />
      </div>

      <!-- Bubble -->
      <div class="group flex flex-col items-start gap-1">
        <div 
          class="px-4 py-3 shadow-sm border text-[15px] leading-relaxed break-words"
          :class="[
            isUser 
              ? 'bg-neutral-700 text-neutral-100 rounded-2xl rounded-tr-sm border-neutral-600' 
              : 'bg-neutral-800 text-neutral-200 rounded-2xl rounded-tl-sm border-neutral-700/80 w-full prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-neutral-900 prose-pre:border prose-pre:border-neutral-700 prose-code:text-emerald-400 marker:text-neutral-500'
          ]"
        >
          <div v-if="isUser">{{ message.content }}</div>
          <div v-else v-html="sanitizedMarkdown"></div>
        </div>
        
        <!-- Actions -->
        <div class="flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" :class="isUser ? 'flex-row-reverse' : ''">
          <button 
            @click="copyText" 
            class="text-neutral-500 hover:text-neutral-300 transition-colors p-1 rounded-md hover:bg-neutral-800"
            :title="copied ? 'Copied!' : 'Copy to clipboard'"
          >
            <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-500" />
            <Copy v-else class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Message } from '~/composables/useChat'
import { marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import hljs from 'highlight.js'
import DOMPurify from 'dompurify'
import { User, Bot, Copy, Check } from 'lucide-vue-next'

marked.use(markedHighlight({
  langPrefix: 'hljs language-',
  highlight(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext'
    return hljs.highlight(code, { language }).value
  }
}))

const props = defineProps<{
  message: Message
}>()

const isUser = computed(() => props.message.role === 'user')
const copied = ref(false)

const sanitizedMarkdown = computed(() => {
  if (isUser.value) return props.message.content
  const rawHtml = marked.parse(props.message.content)
  return import.meta.client ? DOMPurify.sanitize(rawHtml as string) : rawHtml
})

const copyText = async () => {
  try {
    if (import.meta.client) {
      await navigator.clipboard.writeText(props.message.content)
      copied.value = true
      setTimeout(() => { copied.value = false }, 2000)
    }
  } catch (err) {
    console.error('Failed to copy', err)
  }
}
</script>
