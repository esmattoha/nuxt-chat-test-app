export default defineEventHandler(async (event) => {
  const { API_KEY, API_BASE_URL } = useRuntimeConfig(event)

  if (!API_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'API key is not configured' })
  }

  try {
    const response = await $fetch<any>(`${API_BASE_URL}/sessions`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    return response
  } catch (err: any) {
    console.error('API Error:', err.data || err.message || err)
    throw createError({ statusCode: err.statusCode || 500, statusMessage: err.statusMessage || 'Failed to fetch sessions from external API' })
  }
})
