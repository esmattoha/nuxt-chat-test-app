// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss'
  ],

  css: [
    '~/assets/css/main.css',
    'highlight.js/styles/github-dark.css'
  ],

  runtimeConfig: {
    API_KEY: process.env.API_KEY || '',
    API_BASE_URL: process.env.API_BASE_URL || 'https://api.nexusai.com/v1',
    public: {
      // client side config if needed
    }
  },

  compatibilityDate: '2024-04-03'
})
