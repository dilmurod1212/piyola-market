<script setup lang="ts">
import type { Product, ProductCalculation, ProductSku } from '~/types/product.types'
import { cleanHTMLContent } from '~/utils'
import { useCartStore } from '~/stores/cart'
import { breakpointsTailwind, useBreakpoints, useElementBounding } from '@vueuse/core'
import { useProductStore } from '~/stores/product'

const productStore = useProductStore()
const breakpoints = useBreakpoints(breakpointsTailwind)
const installmentRef = useTemplateRef('installmentRef')
const { top } = useElementBounding(installmentRef)
const route = useRoute()
const config = useRuntimeConfig()
const { locale, t } = useI18n()
const slug = route.params.slug as string
const mdAndLarger = breakpoints.greaterOrEqual('md')
const cartStore = useCartStore()

const isMobile = ref(true)
const product = ref<Product | null>(null)
const currentSku = ref<ProductSku | undefined>(undefined)
const isDrawerOpen = ref(false)
const installmentPeriod = ref<number>(6)
const calculations = ref<ProductCalculation | null>(null)
const isAboutDrawer = ref(false)

const { data: productData, status } = await useAsyncData<Product>(
  `product_${slug}`,
  (_nuxtApp, { signal }) => $fetch(`${config.public.apiBase}/v1/_c/products/${slug}`, { signal, lazy: true, server: true })
)

watch(() => productData.value, (newData) => {
  if (newData) {
    product.value = newData
    if (newData.skus?.length) {
      currentSku.value = newData.skus[0]
    }
  }
}, { immediate: true })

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
    { label: t('header.home'), to: '/', icon: '' },
    { label: (product.value?.name as any)?.[locale.value] || 'Product Details' }
  ]
})

const showHeader = computed(() => top.value <= 50)

definePageMeta({
  layout: 'default',
  layoutProps: {
    showMobileHeader: false,
    showMobileNavigation: false
  }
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

onMounted(() => {
  cartStore.fetchCart()
  isMobile.value = !breakpoints.greaterOrEqual('md').value

  watch(breakpoints.greaterOrEqual('md'), (val) => {
    isMobile.value = !val
  })
})

watch(() => isDrawerOpen.value, (value) => {
  if (!value)isAboutDrawer.value = false
})
watch(() => currentSku.value, (value) => {
  productStore.setProductSku(value)
  productStore.setProduct(product.value as Product)
}, { immediate: true, deep: true })

const openDrawer = (isAbout?: boolean) => {
  isDrawerOpen.value = true
  if (isAbout)isAboutDrawer.value = true
}

const currentPriceData = computed(() => {
  if (!currentSku.value) return { price: 0, oldPrice: null, discountLabel: null }

  // User rule: "price" is hidden cost. Use "sale_price" as base.
  const base = Number(currentSku.value.sale_price ?? currentSku.value.price ?? 0)
  const qty = currentQuantity.value

  const discount = Number(currentSku.value.discount || 0)
  const type = currentSku.value.discount_type

  if (discount > 0) {
    let final = base
    let label = ''

    if (type === 'percent') {
      final = base - (base * (discount / 100))
      label = `-${discount}%`
    } else {
      final = base - discount // fixed
      label = `-${discount.toLocaleString('uz-UZ')} ${t('common.sum')}`
    }

    return {
      price: final * qty,
      oldPrice: base * qty,
      discountLabel: label
    }
  }

  return {
    price: base * qty,
    oldPrice: null,
    discountLabel: null
  }
})
</script>

<template>
  <div class="">
    <template v-if="isMobile">
      <div class="relative">
        <LazyMobilePageHeader
          hydrate-on-visible
          class="border-b border-neutral-200 bg-transparent!"
          :show-fixed-header="showHeader"
          fixed
        >
          <template #center>
            <h2 class="text-sm md:text-lg text-center font-semibold line-clamp-1">
              {{ getLoc(product?.name) }}
            </h2>
            <div class="flex-center gap-2">
              <p class="text-sm text-center">
                {{ formatAmount(currentPriceData.price || 0) }} {{ $t('common.sum') }}
              </p>
              <span
                v-if="currentPriceData.oldPrice"
                class="text-neutral-400 text-xs line-through"
              >
                {{ formatAmount(currentPriceData.oldPrice) }} {{ $t('common.sum') }}
              </span>
            </div>
          </template>
          <template #right>
            <MobileProductActions
              :product="product"
              class="static!"
            />
          </template>
        </LazyMobilePageHeader>
        <!--    mobile -->
        <div
          v-if="product"
          class="pb-16 space-y-2"
        >
          <div class="bg-white p-4 sm:p-6 rounded-b-2xl sticky top-0 z-10">
            <LazyMobileProductGallery
              hydrate-on-visible
              :product="product"
              :active-sku="currentSku"
            />
          </div>
          <div class="relative z-20 bg-gray-50 space-y-2">
            <div class="relative z-20">
              <UContainer class="bg-white py-4 rounded-2xl">
                <MobileProductInfo
                  :product="product"
                  :current-sku="currentSku"
                  :current-price-data="currentPriceData"
                />
              </UContainer>
            </div>
            <div
              ref="installmentRef"
              class="relative z-20"
            >
              <LazyProductInstallmentCalculation
                v-model:period="installmentPeriod"
                v-model:calculations="calculations"
                hydrate-on-visible
                :show-fixed-header="showHeader"
                v-bind="{ selectedSku: currentSku }"
              />
            </div>

            <div class="relative z-20">
              <MobileProductVariants
                v-model="currentSku"
                :product="product"
              />
            </div>
            <div class="relative z-20">
              <MobileProductReview :product="product" />
            </div>
            <div class="relative z-20">
              <LazyMobileProductSpecifications
                v-if="product.short_description[locale]"
                hydrate-on-visible
                :title="t('product.about_product')"
                :short-description="product.short_description[locale]"
                @read-more="openDrawer(true)"
              />
            </div>
            <div class="relative z-20">
              <LazyMobileProductSpecifications
                v-if="getLoc(product.description) || product.characteristics?.length"
                hydrate-on-visible
                :description="getLoc(product.description)"
                @read-more="openDrawer"
              />
            </div>
            <UContainer class="bg-white pt-4 rounded-t-2xl overflow-hidden relative z-20">
              <LazySectionsSimilarProducts
                v-if="product"
                hydrate-on-visible
                :product-id="product.id"
              />
            </UContainer>
          </div>

          <!-- Similar Products -->
        </div>
        <div class=" w-full bg-white shadow-2xl rounded-t-2xl fixed bottom-0 left-0 z-60">
          <div class="absolute -top-8 left-0 right-0 h-8 bg-linear-to-t from-white to-transparent pointer-events-none" />
          <UContainer class="py-3 md:py-4">
            <LazyProductAddToCart
              hydrate-on-visible
              size="lg"
              :product="product"
              :sku="currentSku"
              :installment="{ active: !!calculations?.calculations?.length, duration: installmentPeriod }"
            />
          </UContainer>
        </div>
      </div>
    </template>
    <!--    desktop -->
    <template v-else>
      <div class="relative">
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
              class="py-10 "
            >
              <ProductSkeleton />
            </div>
            <div
              v-else-if="product"
              class="flex flex-col gap-10"
            >
              <!-- Top Section: Gallery + Info -->
              <div class="grid grid-cols-1 lg:grid-cols-[610px_1fr] gap-5">
                <LazyProductGallery
                  hydrate-on-visible
                  :product="product"
                  :active-sku="currentSku"
                />
                <ProductInfo
                  :product="product"
                  :current-price-data="currentPriceData"
                  @update:sku="(sku: ProductSku) => currentSku = sku"
                  @open-specs="isDrawerOpen = true"
                />
              </div>

              <!-- Middle: Reviews & Specs -->
              <LazyProductReviews
                hydrate-on-visible
                :product="product"
              />
              <LazyProductDetails
                hydrate-on-visible
                :product="product"
                @open-specs="openDrawer(true)"
              />

              <!-- Similar Products -->
              <LazySectionsSimilarProducts
                v-if="product"
                hydrate-on-visible
                :product-id="product.id"
              />
            </div>
            <div
              v-else
              class="text-center py-20"
            >
              {{ t('product.product_not_found') }}
            </div>
          </UContainer>
        </div>
      </div>
    </template>
    <UDrawer
      v-model:open="isDrawerOpen"
      :direction="mdAndLarger ? 'right' : 'bottom'"
      :handle="!mdAndLarger"
    >
      <template #content>
        <div class="flex flex-col md:gap-2 md:bg-gray-50 md:max-w-150 max-md:max-h-[85dvh] max-md:min-h-[50dvh]">
          <div class="flex items-center justify-between w-full bg-white rounded-b-2xl p-4 sm:p-6">
            <h2 class="text-xl font-bold text-neutral-900 dark:text-white">
              {{ isAboutDrawer ? t('product.about_product') : t('product.specifications') }}
            </h2>
            <UButton
              v-if="mdAndLarger"
              color="neutral"
              variant="ghost"
              icon="i-heroicons-x-mark-20-solid"
              class="rounded-full"
              @click="isDrawerOpen = false"
            />
          </div>
          <div
            v-if="product"
            class="space-y-8 bg-white p-4 sm:p-6 grow rounded-2xl overflow-y-auto"
          >
            <div v-if="isAboutDrawer">
              <h3 class="text-base font-bold mb-4 text-neutral-900 dark:text-white">
                {{ $t('product.characteristics') }}
              </h3>
              <p>{{ product.short_description[locale] }}</p>
            </div>
            <div v-else>
              <!-- Asosiy Ma'lumotlar (Main Specs) -->
              <div v-if="product.characteristics?.length">
                <h3 class="text-base font-bold mb-4 text-neutral-900 dark:text-white">
                  {{ $t('product.characteristics') }}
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
                  {{ $t('product.description') }}
                </h3>
                <div
                  class="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm prose dark:prose-invert max-w-none wrap-break-word"
                  v-html="cleanHTMLContent(getLoc(product.description))"
                />
              </div>
            </div>
          </div>
          <div
            v-if="mdAndLarger"
            class="flex items-center justify-between w-full gap-4 bg-white rounded-t-2xl p-4 sm:p-6"
          >
            <div class="text-2xl font-semibold text-neutral-900 whitespace-nowrap">
              {{ formatPrice(price) }} {{ t('common.sum') }}
            </div>
            <div class="">
              <ProductAddToCart
                v-if="product && currentSku"
                :product="product"
                :sku="currentSku"
                layout="grid"
                size="md"
                class="w-fit"
              />
            </div>
          </div>
        </div>
      </template>
    </UDrawer>
  </div>
</template>
