<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'

const route = useRoute()
const config = useRuntimeConfig()
const slug = route.params.slug as string

const product = ref<Product | null>(null)
const loading = ref(true)

const { data, status, pending, error, refresh, clear } = await useAsyncData<Product>(
  `product_${slug}`,
  (_nuxtApp, { signal }) => $fetch(`${config.public.apiBase}/v1/_c/products/${slug}`, { signal })
)
console.log(data.value, 'data')

if (data.value && data.value) {
  product.value = data.value
}

// SEO
const { locale } = useI18n()

// Active SKU state raised from ProductInfo
const currentSku = ref<ProductSku | undefined>(undefined)

const breadcrumbs = computed(() => {
  return [
    { label: 'Home', to: '/', icon: 'i-heroicons-arrow-left' },
    { label: (product.value?.name as any)?.[locale.value] || 'Product Details' }
  ]
})

useSeoMeta({
  'title': () => (product.value?.name as any)?.[locale.value] || 'Product Details',
  'ogTitle': () => (product.value?.name as any)?.[locale.value] || 'Product Details',
  'description': () => (product.value?.short_description as any)?.[locale.value] || (product.value?.description as any)?.[locale.value] || 'Product description',
  'ogDescription': () => (product.value?.short_description as any)?.[locale.value] || (product.value?.description as any)?.[locale.value] || 'Product description',
  'ogImage': () => product.value?.main_image || '/placeholder.png',
  'twitterCard': 'summary_large_image',
  'twitterTitle': () => (product.value?.name as any)?.[locale.value] || 'Product Details',
  'twitterDescription': () => (product.value?.short_description as any)?.[locale.value] || (product.value?.description as any)?.[locale.value] || 'Product description',
  'twitterImage': () => product.value?.main_image || '/placeholder.png',
  // @ts-expect-error - Nuxt SEO types might be strict but standard allows simple strings for custom meta
  'ogType': 'product',
  'product:price:amount': () => currentSku.value?.sale_price || currentSku.value?.price || product.value?.skus?.[0]?.sale_price || product.value?.skus?.[0]?.price || '0',
  'product:price:currency': 'UZS'
})
</script>

<template>
  <div class="py-5">
    <UContainer>
      <!-- Breadcrumb -->
      <div class="mb-6">
        <AppBreadcrumbs
          :items="breadcrumbs"
          separator-icon="i-heroicons-slash"
        />
      </div>

      <div
        v-if="status === 'pending'"
        class="py-10"
      >
        <ProductSkeleton />
      </div>

      <div
        v-else-if="product"
        class="flex flex-col gap-10"
      >
        <!-- Top Section: Gallery + Info -->
        <div class="grid grid-cols-1 lg:grid-cols-[610px_1fr] gap-5">
          <!-- Left: Gallery (6 cols) -->
          <div>
            <ProductGallery
              :product="product"
              :active-sku="currentSku"
            />
          </div>

          <!-- Right: Info (6 cols) -->
          <div>
            <ProductInfo
              :product="product"
              @update:sku="(sku) => currentSku = sku"
            />
          </div>
        </div>

        <!-- Middle: Reviews & Specs -->
        <div class="grid grid-cols-1 gap-10">
          <!--          <ProductReviews :product="product" /> -->

          <div class="md:col-span-7">
            <ProductDetails :product="product" />
          </div>
          <div class="md:col-span-5">
            <ProductSpecs :product="product" />
          </div>
        </div>
      </div>

      <div
        v-else
        class="text-center py-20"
      >
        Product not found
      </div>
    </UContainer>
  </div>
</template>
