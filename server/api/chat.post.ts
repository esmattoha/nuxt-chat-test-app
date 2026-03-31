export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { API_KEY, API_BASE_URL } = useRuntimeConfig(event)

  if (!API_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'API key is not configured' })
  }

  const { message, conversation = [], sessionId } = body

  if (!message) {
    throw createError({ statusCode: 400, statusMessage: 'Message is required' })
  }

  try {
    const response = await $fetch<any>(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: {
        message: message,
        conversation: conversation,
        ...(sessionId ? { sessionId } : {})
      }
    })

    const reply = response.reply || 'I encountered an error returning a response.'

    return {
      reply,
      sessionId: response.id || response.sessionId || null
    }
  } catch (err: any) {
    console.error('API Error:', err.data || err.message || err)
    throw createError({ statusCode: err.statusCode || 500, statusMessage: err.statusMessage || 'Failed to fetch external API' })
  }
})
