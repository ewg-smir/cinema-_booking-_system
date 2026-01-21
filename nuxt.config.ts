export default defineNuxtConfig({

  modules: ['@pinia/nuxt', '@nuxt/eslint'],
  devtools: { enabled: true },
  css: ['~/assets/scss/main.scss'],

  routeRules: {
    '/api/**': {
      proxy: 'http://localhost:3022/**',
    },
  },

  devServer: {
    port: 3000,
  },

  compatibilityDate: '2024-11-01',

  eslint: {
    config: {
      stylistic: true,
    },
  },
})
