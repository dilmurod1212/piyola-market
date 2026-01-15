<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { cleanHTMLContent } from '~/utils'
import { ProductService } from '~/services/product.api'
import { useCartStore } from '~/stores/cart'

const route = useRoute()
const config = useRuntimeConfig()
const { locale } = useI18n()
const slug = route.params.slug as string

const product = ref<Product | null>(null)
const currentSku = ref<ProductSku | undefined>(undefined)
const isDrawerOpen = ref(false)
const calculations = ref<any>(null)
const cartStore = useCartStore()

const { data, status } = await useAsyncData<Product>(
  `product_${slug}`,
  (_nuxtApp, { signal }) => $fetch(`${config.public.apiBase}/v1/_c/products/${slug}`, { signal })
)

if (data.value && data.value) {
  product.value = data.value
}

const currentQuantity = computed(() => {
  const skuId = currentSku.value?.id || product.value?.skus?.[0]?.id
  if (!skuId) return 1
  return cartStore.getItem(skuId)?.quantity || 1
})

const price = computed(() => {
  const sku = currentSku.value || product.value?.skus?.[0]
  if (!sku) return 0

  const base = Number(sku.sale_price ?? sku.price ?? 0)
  const discount = Number(sku.discount || 0)
  const type = sku.discount_type

  let unitPrice = base
  if (discount > 0) {
    if (type === 'percent') {
      unitPrice = base - (base * (discount / 100))
    } else {
      unitPrice = base - discount
    }
  }
  return unitPrice * currentQuantity.value
})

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

const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''
const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

const fetchCalculations = async () => {
  if (price.value > 0) {
    try {
      calculations.value = await ProductService.calculateProduct(price.value)
    } catch (err) {
      console.error('Failed to fetch calculations:', err)
    }
  }
}

watch(price, () => {
  fetchCalculations()
}, { immediate: true })

onMounted(() => {
  fetchCalculations()
  cartStore.fetchCart()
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
          <ProductGallery
            :product="product"
            :active-sku="currentSku"
          />

          <ProductInfo
            :product="product"
            :calculations="calculations"
            @update:sku="(sku: ProductSku) => currentSku = sku"
            @open-specs="isDrawerOpen = true"
          />
        </div>

        <!-- Middle: Reviews & Specs -->
        <ProductDetails
          :product="product"
          @open-specs="isDrawerOpen = true"
        />

        <!-- Similar Products -->
        <SectionsSimilarProducts
          v-if="product"
          :product-id="product.id"
        />
      </div>
      <div
        v-else
        class="text-center py-20"
      >
        Product not found
      </div>
    </UContainer>
    <UDrawer
      v-model:open="isDrawerOpen"
      direction="right"
      :handle="false"
      :ui="{
        content: 'max-w-[600px] w-full h-full bg-[#F6F6F9]! flex flex-col',
        container: 'p-0 m-0 h-full gap-2',
        header: 'bg-white rounded-b-[24px] px-8 py-6',
        body: 'bg-white rounded-[24px] flex-1 grow overflow-y-auto px-8 py-6',
        footer: 'bg-white rounded-t-[24px] px-8 py-6',
        overlay: 'bg-black/50'
      }"
    >
      <template #header>
        <div class="flex items-center justify-between w-full">
          <h2 class="text-xl font-bold text-neutral-900 dark:text-white">
            Xususiyatlar va tavsif
          </h2>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-heroicons-x-mark-20-solid"
            class="rounded-full"
            @click="isDrawerOpen = false"
          />
        </div>
      </template>

      <template #body>
        <div
          v-if="product"
          class="space-y-8"
        >
          <!-- Asosiy Ma'lumotlar (Main Specs) -->
          <div v-if="product.characteristics?.length">
            <h3 class="text-base font-bold mb-4 text-neutral-900 dark:text-white">
              Asosiy Ma'lumotlar
            </h3>
            <div class="flex flex-col gap-4">
              <div
                v-for="(spec, i) in product.characteristics"
                :key="i"
                class="flex items-start justify-between gap-3 py-1"
              >
                <div class="text-[#8F8FA1] text-sm whitespace-nowrap shrink-0">
                  {{ spec.label[locale] }}
                </div>
                <div class="flex-1 border-b border-dashed border-[#EAEAEA] dark:border-neutral-700 mt-[14px] min-w-[20px]" />
                <div class="text-neutral-900 dark:text-white font-medium text-sm text-right wrap-break-word min-w-0">
                  {{ spec.title[locale] }}
                </div>
              </div>
            </div>
          </div>
          <!-- Tavsif (Description) -->
          <div v-if="getLoc(product.description)">
            <h3 class="text-base font-bold mb-3 text-neutral-900 dark:text-white">
              Tavsif
            </h3>
            <div
              class="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm prose dark:prose-invert max-w-none wrap-break-word"
              v-html="cleanHTMLContent(getLoc(product.description))"
            />
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex items-center justify-between w-full gap-4">
          <div class="text-2xl font-semibold text-neutral-900 dark:text-white whitespace-nowrap">
            {{ formatPrice(price) }} so'm
          </div>
          <div class="flex gap-2">
            <UButton
              color="primary"
              variant="solid"
              class="justify-center rounded-xl"
              size="lg"
            >
              Add to Cart
            </UButton>
            <UButton
              variant="subtle"
              class="justify-center rounded-xl bg-secondary-500! text-neutral-900!"
              size="lg"
            >
              Checkout Now
            </UButton>
          </div>
        </div>
      </template>
    </UDrawer>
  </div>
</template>
