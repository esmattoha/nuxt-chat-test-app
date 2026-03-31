<template>
  <div class="flex h-screen bg-neutral-900 text-neutral-100 font-sans overflow-hidden">
    <!-- Mobile Sidebar Backdrop -->
    <div 
      v-if="sidebarOpen" 
      @click="sidebarOpen = false" 
      class="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
    ></div>

    <!-- Sidebar -->
    <aside 
      class="fixed inset-y-0 left-0 z-50 w-[260px] transform bg-neutral-950 transition-transform duration-300 lg:static lg:translate-x-0 border-r border-neutral-800"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <Sidebar />
    </aside>

    <!-- Main Chat Area -->
    <main class="flex-1 flex flex-col min-w-0 relative h-full">
      <!-- Mobile header -->
      <header class="h-14 flex items-center justify-between px-4 border-b border-neutral-800 bg-neutral-900/80 backdrop-blur lg:hidden sticky top-0 z-30">
        <button 
          @click="sidebarOpen = true" 
          class="p-2 -ml-2 text-neutral-400 hover:text-neutral-100 rounded-md"
        >
          <Menu class="w-5 h-5" />
        </button>
        <span class="font-medium">NuxtChat</span>
        <button 
          @click="createNewChat"
          class="p-2 -mr-2 text-neutral-400 hover:text-neutral-100 rounded-md"
        >
          <Plus class="w-5 h-5" />
        </button>
      </header>
      
      <div class="flex-1 overflow-hidden relative">
        <ChatWindow />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Sidebar from '~/components/Sidebar.vue'
import ChatWindow from '~/components/ChatWindow.vue'
import { Menu, Plus } from 'lucide-vue-next'
import { useChat } from '~/composables/useChat'

const sidebarOpen = ref(false)
const { loadSessions, createNewSession } = useChat()

const createNewChat = () => {
  createNewSession()
  sidebarOpen.value = false
}

onMounted(() => {
  loadSessions()
  
  // Register Cmd/Ctrl + K shortcut
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      createNewChat()
    }
  })
})
</script>

<style>
/* Base typography */
body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  @apply bg-neutral-900 text-neutral-100 antialiased;
}
</style>
