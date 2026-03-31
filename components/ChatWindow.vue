<template>
  <div class="h-full flex flex-col relative w-full overflow-hidden">
    <div
      ref="scrollContainer"
      class="flex-1 overflow-y-auto px-4 py-8 md:px-12 scrollbar-thin pb-36"
    >
      <div class="max-w-3xl mx-auto space-y-6">
        <template v-if="isFetchingHistory">
          <div class="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
            <div class="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <p class="text-neutral-400 text-sm">Loading conversation history...</p>
          </div>
        </template>
        
        <template v-else-if="messages.length > 0">
          <MessageBubble
            v-for="msg in messages"
            :key="msg.id"
            :message="msg"
          />
          
          <!-- Typing Indicator -->
          <div v-if="isLoading" class="flex gap-4">
            <div class="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 shadow-sm text-white">
              <Bot class="w-5 h-5" />
            </div>
            <div class="bg-neutral-800 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-neutral-700 text-neutral-200 self-start">
               <div class="flex items-center gap-1.5 h-5">
                 <div class="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                 <div class="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                 <div class="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
               </div>
            </div>
          </div>
        </template>
        
        <div v-else class="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
          <div class="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center border border-neutral-700/50 shadow-lg">
            <MessageSquare class="w-8 h-8 text-neutral-400" />
          </div>
          <h2 class="text-2xl font-semibold text-neutral-200">How can I help you today?</h2>
          <p class="text-neutral-400 text-sm max-w-sm">Type a message below to start a new conversation. Your chat history is synced via our API.</p>
        </div>
      </div>
    </div>
    
    <div class="absolute bottom-0 w-full left-0 bg-gradient-to-t from-neutral-900 to-transparent pt-10 pb-6 px-4 md:px-12">
      <div class="max-w-3xl mx-auto">
        <ChatInput @submit="scrollToBottom" />
        <div class="text-center mt-3 text-xs text-neutral-500">
          AI generated content may be inaccurate. Verify important information.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useChat } from '~/composables/useChat'
import { Bot, MessageSquare } from 'lucide-vue-next'
import ChatInput from './ChatInput.vue'
import MessageBubble from './MessageBubble.vue'

const { messages, isLoading, isFetchingHistory, activeSessionId } = useChat()
const scrollContainer = ref<HTMLElement | null>(null)

const scrollToBottom = async () => {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTo({
      top: scrollContainer.value.scrollHeight,
      behavior: 'smooth'
    })
  }
}

// Auto-scroll on new messages or loading changes
watch(
  () => [messages.value.length, isLoading.value],
  scrollToBottom,
  { deep: true }
)

// Auto scroll on tab change or init
watch(activeSessionId, scrollToBottom)
onMounted(scrollToBottom)
</script>
