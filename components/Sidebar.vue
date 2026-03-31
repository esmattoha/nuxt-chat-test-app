<template>
  <div class="h-full bg-neutral-950 flex flex-col justify-between py-4 px-3 space-y-4">
    <div>
      <div class="flex items-center gap-2 px-2 pb-6 text-neutral-100 font-semibold tracking-wide text-lg">
        <MessageSquare class="w-6 h-6" />
        NuxtChat
      </div>

      <button
        @click="createNewSession"
        class="w-full flex items-center justify-between px-3 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 rounded-lg transition-colors border border-neutral-700 font-medium shadow-sm"
      >
        <span class="flex items-center gap-2">
          <Plus class="w-4 h-4" />
          New chat
        </span>
        <span class="text-neutral-500 text-xs shadow-sm bg-neutral-900 border border-neutral-700 px-1.5 py-0.5 rounded flex items-center">
          <span class="text-[10px]">&nbsp;⌘</span>K
        </span>
      </button>

      <div class="mt-6 flex flex-col space-y-1 overflow-y-auto max-h-[calc(100vh-250px)] px-1 scrollbar-thin">
        <div v-for="session in sortedSessions" :key="session.id" class="group relative">
          <button
            @click="setActiveSession(session.id)"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm text-left truncate pr-10"
            :class="[
              session.id === activeSessionId
                ? 'bg-neutral-800 text-neutral-100 font-medium'
                : 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200'
            ]"
          >
            <MessageCircle class="w-4 h-4 flex-shrink-0" />
            <span class="truncate">{{ session.title }}</span>
          </button>
          
          <button
            v-if="sessions.length > 1"
            title="Delete chat"
            @click="deleteSession(session.id)"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity p-1"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
    
    <div class="px-2 pt-2 border-t border-neutral-800/80">
       <a href="https://github.com/nuxt/nuxt" target="_blank" class="flex items-center gap-2 text-neutral-400 hover:text-neutral-200 text-sm transition-colors cursor-pointer px-2 py-1.5 rounded-md hover:bg-neutral-800/50">
        <Github class="w-4 h-4" />
        Powered by Nuxt 3
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useChat } from '~/composables/useChat'
import { Plus, MessageSquare, MessageCircle, Trash2, Github } from 'lucide-vue-next'

const { sessions, activeSessionId, createNewSession, setActiveSession, deleteSession } = useChat()

// Sort sessions so the latest updated is always on top
const sortedSessions = computed(() => {
  return [...sessions.value].sort((a, b) => b.updatedAt - a.updatedAt)
})

// Optional feature component: Handle global hotkey for "New Chat" (Cmd+K)
defineExpose({ createNewSession })
</script>
