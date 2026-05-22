// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/image', '@nuxtjs/i18n', '@pinia/nuxt', 'dayjs-nuxt', '@formkit/auto-animate/nuxt', '@nuxtjs/sitemap'],

  devtools: {
    enabled: true
  },

  app: {
    head: {
      title: 'Piyola Market — Original parfumeriya va atirlar',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Piyola Market — original atir, parfumeriya va kosmetika mahsulotlarini qulay narxlarda bo\'lib to\'lash bilan oling. Tez yetkazib berish va maxsus takliflar.' },
        { name: 'facebook-domain-verification', content: '42tsijrgxt9kowppqlj3vh747g3uet' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Piyola Market' },
        { property: 'og:image', content: 'https://piyolamarket.uz/android-chrome-512x512.png' },
        { property: 'og:image:width', content: '512' },
        { property: 'og:image:height', content: '512' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: 'https://piyolamarket.uz/android-chrome-512x512.png' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  css: ['~/assets/css/main.css'],
  site: {
    url: 'https://piyolamarket.uz',
    name: 'Piyola Market'
  },
  colorMode: {
    preference: 'light',
    fallback: 'light'
  },

  runtimeConfig: {
    public: {
      apiBase: import.meta.env.VITE_APP_BASE_URL,
      fbPixelId: process.env.FACEBOOK_BUSINESS_PIXEL_ID
    }
  },
  routeRules: {
    // Cache
    '/_ipx/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },

    // Static assets
    '/**/*.svg': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.png': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.jpg': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/**/*.webp': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },

    // Static pages - isr OK (slug yo'q)
    '/about': { isr: 86400 },
    '/contacts': { isr: 86400 },
    '/faq': { isr: 86400 },
    '/privacy': { isr: 86400 },

    // Dynamic slug sahifalar - faqat SSR
    '/category/**': { ssr: true },
    '/products/**': { ssr: true },
    '/catalog/**': { ssr: true },

    // No cache - dynamic
    '/profile/**': { ssr: true },
    '/checkout/**': { ssr: true },
    '/cart': { ssr: true },
    '/favorites': { ssr: true }
  },
  features: {
    inlineStyles: true
  },
  experimental: {
    payloadExtraction: false
  },
  compatibilityDate: '2025-01-15',
  nitro: {
    compressPublicAssets: { gzip: true, brotli: true },
    minify: true,
    prerender: {
      routes: ['/'],
      crawlLinks: false
    }
  },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('@vueuse')) return 'vueuse'
            if (id.includes('zod')) return 'zod'
          }
        }
      }
    },
    css: {
      devSourcemap: false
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
  fonts: {
    defaults: {
      weights: [300, 400, 500, 600, 700],
      subsets: ['latin', 'cyrillic']
    },
    display: 'swap',
    preload: true
  },

  i18n: {
    locales: [
      { code: 'uz', iso: 'uz-UZ', file: 'uz.json' },
      { code: 'ru', iso: 'ru-RU', file: 'ru.json' },
      { code: 'en', iso: 'en-US', file: 'en.json' }
    ],
    defaultLocale: 'uz',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    lazy: true,
    langDir: 'locales'
  },
  image: {
    quality: 70,
    format: ['webp', 'avif'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280
    }
  },
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: [
      '/cart',
      '/checkout/**',
      '/profile/**',
      '/favorites/**',
      '/api-example',
      '/**/cart',
      '/**/checkout/**',
      '/**/profile/**',
      '/**/favorites/**',
      '/**/api-example'
    ]
  }
})
