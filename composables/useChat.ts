export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  updatedAt: number
}

export const useChat = () => {
  const sessions = useState<ChatSession[]>('chat-sessions', () => [])
  const activeSessionId = useState<string | null>('active-session-id', () => null)
  const isLoading = useState<boolean>('chat-loading', () => false)
  const isFetchingHistory = useState<boolean>('chat-history-loading', () => false)

  // Computed properties
  const activeSession = computed(() => 
    sessions.value.find(s => s.id === activeSessionId.value) || null
  )

  const messages = computed(() => activeSession.value?.messages || [])

  // Load purely from API
  const loadSessions = async () => {
    isFetchingHistory.value = true
    try {
      const data = await $fetch<any>('/api/sessions')
      const sessionsData = data.sessions || []
      
      if (Array.isArray(sessionsData)) {
        // Assume API returns array of sessions like { id, title, updatedAt }
        // We ensure `messages` array exists for the local store
        sessions.value = sessionsData.map((s: any) => ({
          ...s,
          messages: s.messages || [],
          updatedAt: new Date(s.updatedAt || Date.now()).getTime()
        }))

        const firstSession = sessions.value[0]
        if (firstSession && !activeSessionId.value) {
          activeSessionId.value = firstSession.id
          await fetchSessionDetails(firstSession.id)
        }
      }
      
      if (sessions.value.length === 0) {
        createNewSession()
      }
    } catch (e) {
      console.error('Failed to parse sessions from API', e)
      if (sessions.value.length === 0) {
        createNewSession()
      }
    } finally {
      isFetchingHistory.value = false
    }
  }

  const fetchSessionDetails = async (id: string) => {
    if (id.startsWith('local-')) return // Don't fetch if it's a new unsaved session

    // Check if we already have messages
    const sessionToUpdate = sessions.value.find(s => s.id === id)
    if (sessionToUpdate && sessionToUpdate.messages.length > 0) return // Cached

    isFetchingHistory.value = true
    try {
      const data = await $fetch<any>(`/api/sessions/${id}`)
      if (data && data.session && sessionToUpdate) {
        // Assume API returns the session object with a messages array
        sessionToUpdate.messages = (data.session.messages || []).map((msg: any) => ({
            id: msg.id || crypto.randomUUID(),
            role: msg.role,
            content: msg.content,
            timestamp: msg.createdAt ? new Date(msg.createdAt).getTime() : Date.now()
        }))
      }
    } catch (e) {
      console.error(`Failed to load session details for ${id}`, e)
    } finally {
      isFetchingHistory.value = false
    }
  }

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: `local-${crypto.randomUUID()}`,
      title: 'New Chat',
      messages: [],
      updatedAt: Date.now()
    }
    sessions.value.unshift(newSession)
    activeSessionId.value = newSession.id
  }

  const setActiveSession = async (id: string) => {
    activeSessionId.value = id
    await fetchSessionDetails(id)
  }

  const deleteSession = (id: string) => {
    sessions.value = sessions.value.filter(s => s.id !== id)
    if (activeSessionId.value === id) {
      const nextSession = sessions.value[0]
      if (nextSession) {
        setActiveSession(nextSession.id)
      } else {
        activeSessionId.value = null
      }
    }
    if (sessions.value.length === 0) {
      createNewSession()
    }
    // We optionally could do $fetch(`/api/sessions/${id}`, { method: 'DELETE' })
  }

  // Generating a simple title based on first query
  const generateTitle = (message: string) => {
    const limit = 30
    return message.length > limit ? message.slice(0, limit) + '...' : message
  }

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading.value || !activeSessionId.value) return

    const session = activeSession.value
    if (!session) return

    // Set title on first message locally
    if (session.messages.length === 0) {
      session.title = generateTitle(content)
    }

    // Add user message to UI immediately
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now()
    }
    
    session.messages.push(userMessage)
    session.updatedAt = Date.now()

    // Retrieve conversation history to send to API
    const conversation = session.messages.slice(0, -1).map(m => ({
      role: m.role,
      content: m.content
    }))

    isLoading.value = true

    // Only pass sessionId if it's an existing API session (not local UUID)
    const isLocal = session.id.startsWith('local-')
    const externalSessionId = isLocal ? undefined : session.id

    try {
      const response = await $fetch<{ reply: string, sessionId?: string }>('/api/chat', {
        method: 'POST',
        body: {
          message: content,
          conversation,
          sessionId: externalSessionId
        }
      })

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.reply,
        timestamp: Date.now()
      }

      session.messages.push(aiMessage)
      session.updatedAt = Date.now()

      // If this was a new session, the API might have returned the new ID
      if (isLocal && response.sessionId) {
        session.id = response.sessionId
        activeSessionId.value = session.id
        // Refetch sessions list in background to update titles/list globally
        $fetch<any>('/api/sessions').then((data: any) => {
            const sessionsData = data.sessions || [];
            if (Array.isArray(sessionsData)) {
                 sessions.value = sessionsData.map((s: any) => {
                    const existing = sessions.value.find(ex => ex.id === s.id) || (s.id === session.id ? session : null)
                    return {
                        ...s,
                        messages: existing ? existing.messages : (s.messages || []),
                        updatedAt: new Date(s.updatedAt || Date.now()).getTime()
                    }
                 }).sort((a: any, b: any) => b.updatedAt - a.updatedAt)

                // Re-link the active session to the new id object
                 if (!sessions.value.find(s => s.id === activeSessionId.value)) {
                    sessions.value.unshift(session) // fallback safety
                 }
            }
        }).catch((e: any) => console.error(e))
      }

    } catch (error: any) {
      console.error('Failed to send message:', error)
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `**Error:** Unable to connect to backend or process your request. ${error.statusMessage || ''}`,
        timestamp: Date.now()
      }
      session.messages.push(errorMsg)
    } finally {
      isLoading.value = false
    }
  }

  return {
    sessions,
    activeSessionId,
    activeSession,
    messages,
    isLoading,
    isFetchingHistory,
    loadSessions,
    createNewSession,
    setActiveSession,
    deleteSession,
    sendMessage
  }
}
