// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/image', '@nuxtjs/i18n', '@pinia/nuxt', 'dayjs-nuxt', '@formkit/auto-animate/nuxt'],

  devtools: {
    enabled: true
  },

  app: {
    head: {
      title: 'Tima Kids - Bolalar uchun zamonaviy kiyimlar',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Tima Kids - bolalar va o\'smirlar uchun yuqori sifatli, zamonaviy va qulay kiyimlar do\'koni. O\'zbekiston bo\'ylab yetkazib berish xizmati mavjud.' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'light',
    fallback: 'light'
  },

  runtimeConfig: {
    public: {
      apiBase: import.meta.env.VITE_APP_BASE_URL
    }
  },

  routeRules: {
    // '/': { prerender: true },
    '/_ipx/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.svg': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.png': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.jpg': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.webp': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } }
  },
  compatibilityDate: '2025-01-15',

  vite: {
    server: {
      allowedHosts: true
    }
  },
  dayjs: {
    locales: ['ru', 'en'],
    plugins: ['relativeTime', 'utc', 'timezone'],
    defaultLocale: 'ru',
    defaultTimezone: 'Asia/Tashkent'
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  i18n: {
    locales: [
      { code: 'uz', iso: 'uz-UZ', file: 'uz.json' },
      { code: 'ru', iso: 'ru-RU', file: 'ru.json' },
      { code: 'en', iso: 'en-US', file: 'en.json' }
    ],
    defaultLocale: 'ru',
    strategy: 'prefix_except_default',
    langDir: './locales'
  },

  image: {
    format: ['avif', 'webp']
  }
})
