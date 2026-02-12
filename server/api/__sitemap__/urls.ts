// server/api/__sitemap__/urls.ts
import { defineSitemapEventHandler } from '#imports'

export default defineSitemapEventHandler(async () => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBase

  const urls: any[] = []

  // ==================
  // STATIK SAHIFALAR
  // ==================
  const staticPages = [
    { loc: '/', changefreq: 'daily', priority: 1.0 },
    { loc: '/about', changefreq: 'monthly', priority: 0.5 },
    { loc: '/contacts', changefreq: 'monthly', priority: 0.5 },
    { loc: '/faq', changefreq: 'monthly', priority: 0.4 },
    { loc: '/privacy', changefreq: 'yearly', priority: 0.3 },
    { loc: '/products', changefreq: 'daily', priority: 0.9 },
    { loc: '/category', changefreq: 'daily', priority: 0.8 }
  ]

  urls.push(...staticPages)

  // ==================
  // DINAMIK SAHIFALAR
  // ==================
  try {
    // Kategoriyalar
    const catRes = await $fetch<any>(`${baseUrl}/categories`)
    catRes?.data?.forEach((cat: any) => {
      // /category/[slug]
      urls.push({
        loc: `/category/${cat.slug}`,
        lastmod: cat.updated_at,
        changefreq: 'weekly',
        priority: 0.8
      })

      // /category/[slug]/[category] - sub kategoriyalar
      cat.children?.forEach((subcat: any) => {
        urls.push({
          loc: `/category/${cat.slug}/${subcat.slug}`,
          lastmod: subcat.updated_at,
          changefreq: 'weekly',
          priority: 0.7
        })
      })
    })

    // Mahsulotlar
    const prodRes = await $fetch<any>(`${baseUrl}/products?limit=1000`)
    prodRes?.data?.forEach((product: any) => {
      // /products/[slug]
      urls.push({
        loc: `/products/${product.slug}`,
        lastmod: product.updated_at,
        changefreq: 'daily',
        priority: 0.9
      })
    })

    // Catalog (agar alohida API bo'lsa)
    const catalogRes = await $fetch<any>(`${baseUrl}/catalogs`)
    catalogRes?.data?.forEach((catalog: any) => {
      // /catalog/[slug]
      urls.push({
        loc: `/catalog/${catalog.slug}`,
        lastmod: catalog.updated_at,
        changefreq: 'weekly',
        priority: 0.7
      })
    })
  } catch (e) {
    console.error('Sitemap fetch error:', e)
  }

  return urls
})
