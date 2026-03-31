<template>
  <div class="relative w-full max-w-3xl mx-auto shadow-xl bg-neutral-800 rounded-2xl border border-neutral-700 transition-all focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:border-emerald-500/50">
    <form @submit.prevent="submitMessage" class="relative flex items-end w-full px-4 py-3">
      <textarea
        ref="textareaRef"
        v-model="input"
        class="w-full max-h-[200px] min-h-[24px] bg-transparent text-neutral-100 placeholder-neutral-500 resize-none outline-none overflow-y-auto scrollbar-thin leading-relaxed pr-12 text-[15px]"
        placeholder="Send a message..."
        rows="1"
        @keydown.enter.prevent="handleEnter"
        @input="autoResize"
        :disabled="isLoading"
      ></textarea>
      
      <button
        type="submit"
        :disabled="!input.trim() || isLoading"
        class="absolute right-3 bottom-0 mb-2.5 p-1.5 rounded-lg transition-all flex items-center justify-center"
        :class="[
          input.trim() && !isLoading
            ? 'bg-emerald-600 text-white shadow hover:bg-emerald-500' 
            : 'bg-neutral-700/50 text-neutral-500 cursor-not-allowed'
        ]"
      >
         <template v-if="isLoading">
            <div class="w-5 h-5 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin"></div>
         </template>
         <ArrowUp v-else class="w-5 h-5" />
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useChat } from '~/composables/useChat'
import { ArrowUp } from 'lucide-vue-next'

const emit = defineEmits(['submit'])
const { sendMessage, isLoading, activeSessionId } = useChat()

const input = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const autoResize = () => {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = `${textareaRef.value.scrollHeight}px`
  }
}

const handleEnter = (e: KeyboardEvent) => {
  if (e.shiftKey) {
    // allow newline
    autoResize()
    return
  }
  submitMessage()
}

const submitMessage = async () => {
  const text = input.value
  if (!text.trim() || isLoading.value) return
  
  input.value = ''
  autoResize() // Reset back
  emit('submit')
  
  await sendMessage(text)
}

// Reset text area gracefully when switching chats
watch(activeSessionId, () => {
  if (!isLoading.value) {
     input.value = ''
     autoResize()
     // Optionally focus
     nextTick(() => {
       textareaRef.value?.focus()
     })
  }
})

// Auto resize on mount
nextTick(autoResize)
</script>
