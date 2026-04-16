# Piyola Market 🌸🛒

Piyola Market — turli xil brendlardagi atirlar va parfyumeriya mahsulotlari uchun zamonaviy internet do'kon.
Ushbu loyiha Piyola Market brendining rasmiy onlayn e-commerce platformasi hisoblanadi.

🌐 Production: https://piyolamarket.uz/

---

## 📌 Project Overview

Piyola Market — yuqori performance, SEO optimizatsiya va scalable arxitekturaga ega zamonaviy parfyumeriya e-commerce platforma. Loyiha SSR va ISR texnologiyalari asosida qurilgan bo'lib, tezkor yuklanish, qidiruv tizimlarida yuqori reyting va foydalanuvchi uchun qulay interfeysni ta'minlaydi.

Asosiy maqsadlar:

- ⚡ Yuqori tezlik va optimizatsiya
- 🔍 SEO friendly arxitektura
- 🌍 Ko'p tillilik (uz / ru / en)
- 📱 Mobile-first dizayn
- 🛒 To'liq e-commerce funksionallik (savat, checkout, to'lov, buyurtma kuzatish)
- 💳 Muddatli to'lov va online to'lov tizimlari integratsiyasi
- 🧩 Modulli va kengaytiriladigan struktura

---

## 🚀 Tech Stack

- **Nuxt 4** (SSR + ISR)
- **Nuxt UI** — UI component library
- **Nuxt Image** — WebP / AVIF optimizatsiya
- **Nuxt Fonts** — Google Fonts avtomatik optimizatsiya
- **@nuxtjs/i18n** — ko'p tillilik
- **Pinia** — state management
- **Day.js** — sana/vaqt formatlash
- **@nuxtjs/sitemap** — dinamik sitemap
- **@formkit/auto-animate** — animatsiyalar
- **ESLint** — kod sifati
- **Nitro** — server engine
- **Zod** — validation

---

## 🏗 Architecture

Rendering strategiyasi:

- **SSR** (Server Side Rendering) — dinamik va xavfsiz sahifalar uchun (profile, checkout, cart)
- **ISR** (Incremental Static Regeneration) — katalog va mahsulot sahifalari uchun
- **Static asset caching** — 1 yilgacha immutable cache
- **Gzip + Brotli** compression
- **Manual chunk splitting**

---

## 📂 Project Structure

```
.
├── assets/          # CSS, images, static resources
├── components/      # Vue komponentlar
├── composables/     # Composable funksiyalar
├── layouts/         # Page layoutlar
├── pages/           # Sahifalar (file-based routing)
├── server/          # API routes va server middleware
├── services/        # API service layerlari
├── stores/          # Pinia storelari
├── locales/         # i18n til fayllari (uz, ru, en)
├── types/           # TypeScript type definitionlar
├── utils/           # Utility/helper funksiyalar
├── public/          # Static fayllar
├── nuxt.config.ts   # Nuxt konfiguratsiya
└── package.json
```

---

## ⚙️ Installation

Dependencies o'rnatish:

```bash
pnpm install
```

yoki

```bash
npm install
```

---

## 💻 Development

Development server ishga tushirish:

```bash
pnpm dev
```

Server manzili: http://localhost:3000

---

## 🏗 Production Build

Production build yaratish:

```bash
pnpm build
```

Local preview:

```bash
pnpm preview
```

---

## 🌍 Internationalization (i18n)

Qo'llab-quvvatlanadigan tillar:

- 🇺🇿 Uzbek (uz) - default
- 🇷🇺 Russian (ru) 
- 🇬🇧 English (en)

Strategy: `prefix_except_default`\
Default locale: `uz`

Til fayllari:

```
/locales/uz.json
/locales/ru.json
/locales/en.json
```

---

## ⚡ Performance & Caching Strategy

Static assetlar 1 yilga cache qilinadi:

| Asset          | Cache-Control                              |
| -------------- | ------------------------------------------ |
| `/_nuxt/**`    | `public, max-age=31536000, immutable`      |
| `/_ipx/**`     | `public, max-age=31536000, immutable`      |
| `*.svg`        | `public, max-age=31536000, immutable`      |
| `*.png`        | `public, max-age=31536000, immutable`      |
| `*.jpg`        | `public, max-age=31536000, immutable`      |
| `*.webp`       | `public, max-age=31536000, immutable`      |

---

## 🔄 ISR Routes

| Route            | Revalidate |
| ---------------- | ---------- |
| `/`              | 3600s      |
| `/about`         | 86400s     |
| `/contacts`      | 86400s     |
| `/faq`           | 86400s     |
| `/privacy`       | 86400s     |
| `/category/**`   | 1800s      |
| `/products/**`   | 1800s      |
| `/catalog/**`    | 1800s      |

---

## 🔒 Dynamic (SSR Only)

- `/profile/**`
- `/checkout/**`
- `/cart`
- `/favorites`

---

## 🖼 Image Optimization

- Quality: 80
- Formats: WebP, AVIF
- Responsive breakpoints:
  - xs: 320
  - sm: 640
  - md: 768
  - lg: 1024
  - xl: 1280

---

## 🔐 Environment Variables

`.env` fayl:

```
VITE_APP_BASE_URL=https://api.iscope.uz/api
```

Runtime config:

```ts
runtimeConfig: {
  public: {
    apiBase: import.meta.env.VITE_APP_BASE_URL
  }
}
```

---

## 🗺 Sitemap

Dynamic sitemap endpoint:

```
/api/__sitemap__/urls
```

---

## 🧠 SEO

- Dynamic meta tags
- OpenGraph
- Sitemap
- ISR
- Optimized images (WebP / AVIF)
- Clean URL structure
- Compression (gzip + brotli)
- Facebook Pixel integratsiya

---

## 🧪 Code Quality

- ESLint configured
- `commaDangle: never`
- `braceStyle: 1tbs`
- Modular architecture
- Lazy loading
- Route-based optimization
- TypeScript strict mode

---

## 🚀 Deployment

Deploy qilish mumkin:

- Vercel
- Node.js server
- Docker
- VPS + Nginx

Nitro optimizations:

- Public asset compression
- Minification enabled
- Selective prerender

---

## 📄 License

Private commercial project.\
© Piyola-market — https://piyolamarket.uz
