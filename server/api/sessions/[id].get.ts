export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const { API_KEY, API_BASE_URL } = useRuntimeConfig(event)

  if (!API_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'API key is not configured' })
  }

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Session ID is missing' })
  }

  try {
    const response = await $fetch<any>(`${API_BASE_URL}/sessions/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    return response
  } catch (err: any) {
    console.error(`API Error for session ${id}:`, err.data || err.message || err)
    throw createError({ statusCode: err.statusCode || 500, statusMessage: err.statusMessage || `Failed to fetch session ${id} from external API` })
  }
})
