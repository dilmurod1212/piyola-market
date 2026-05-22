<script setup lang="ts">
import type { Product, ProductCalculation, ProductSku } from '~/types/product.types'
import { cleanHTMLContent, formatAmount } from '~/utils'
import { useCartStore } from '~/stores/cart'
import { useProductStore } from '~/stores/product'
import { priceFormatter } from '~/composables/usePriceFormatter'
import { useDevice } from '~/composables/useDevice'
import { useElementHeightPercent } from '~/composables/useElementHeightPercent'
import useFixedPrice from '~/composables/useFixedPrice'

const productStore = useProductStore()
const route = useRoute()
const config = useRuntimeConfig()
const { locale, t } = useI18n()
const slug = route.params.slug as string
const skuId = ref(route.query.skuId as string)
const cartStore = useCartStore()
const { providers } = storeToRefs(productStore)
const { isMobile } = useDevice()
const drawerContent = useTemplateRef('drawerContentRef')
const { heightPercent } = useElementHeightPercent(drawerContent)
const showScroll = computed(() => heightPercent.value > 85)
const localePath = useLocalePath()
const commonStore = useCommonStore()
const { categories } = storeToRefs(commonStore)

const paymentMethod = ref<string>('')
const paymentType = ref<'installment' | 'cash'>('installment')
const product = ref<Product | null>(null)
const currentSku = ref<ProductSku | undefined>(undefined)
const isDrawerOpen = ref(false)
const isOpenAboutModal = ref(false)
const mounted = ref(false)
const installmentPeriod = ref<number>(12)
const calculations = ref<ProductCalculation | null>(null)
const isAboutDrawer = ref(false)
const extraCrumbs = ref<{ label: string, to: string }[]>([])

const { data: productData, status } = await useAsyncData<Product>(
  `product_${slug}`,
  (_nuxtApp, { signal }) => $fetch(`${config.public.apiBase}/v1/_c/products/${slug}`, { signal, lazy: true, server: true })
)

watch(() => productData.value, (newData) => {
  if (newData) {
    product.value = newData
    if (newData.skus?.length) {
      currentSku.value = newData.skus.find(item => item.id === Number(skuId.value)) ?? newData.skus[0]
    }
  }
}, { immediate: true })

watchEffect(() => {
  if (categories.value.length && product.value) {
    const category = categories.value.find(item => item.id === product.value?.category.parent_id)
    if (category)
      extraCrumbs.value = [
        { label: category.name[locale.value], to: localePath(`/category/${category.slug}`) },
        { label: product.value.category.name[locale.value], to: localePath(`/category/${category.slug}/${product.value.category.slug}`) }
      ]
  }
})

const tabItems = computed(() => {
  return [
    { label: t('checkout.installment'), value: 'installment' },
    { label: t('checkout.online_payment'), value: 'cash' }
  ]
})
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
    if (type === 'percentage') {
      unitPrice = base - (base * (discount / 100))
    } else {
      unitPrice = base - discount
    }
  }
  return unitPrice * currentQuantity.value
})

const breadcrumbs = computed(() => {
  return [
    { label: t('header.home'), to: localePath('/'), icon: '' },
    ...extraCrumbs.value,
    { label: (product.value?.name as any)?.[locale.value] || t('common.product_not_found') }
  ]
})

definePageMeta({
  layout: 'default',
  layoutProps: {
    showMobileHeader: false,
    showMobileNavigation: false
  }
})
const lcpImage = computed(() => currentSku.value?.main_image || product.value?.main_image)
const canonicalUrl = computed(() => {
  const canonicalSlug = product.value?.slug || slug
  if (!canonicalSlug) return ''
  return `https://piyolamarket.uz${localePath(`/products/${canonicalSlug}`)}`
})
const productJsonLd = computed(() => {
  if (!product.value) return null
  const sku = currentSku.value || product.value.skus?.[0]
  const priceValue = sku ? Number(sku.sale_price ?? sku.price ?? 0) : 0
  const inStock = (sku?.count ?? 0) > 0
  const ratingValue = Number(product.value.rating || 0)
  const reviewCount = product.value.reviews_count || 0
  const images = [product.value.main_image, ...(product.value.product_images || [])].filter(Boolean)
  const name = (product.value.name as any)?.[locale.value] || (product.value.name as any)?.uz || ''
  const description = (product.value.short_description as any)?.[locale.value] || (product.value.description as any)?.[locale.value] || ''

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': name,
    'description': description,
    'image': images,
    'sku': sku?.sku || String(sku?.id ?? product.value.id),
    'offers': {
      '@type': 'Offer',
      'url': canonicalUrl.value,
      'priceCurrency': 'UZS',
      'price': priceValue.toString(),
      'availability': inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      'itemCondition': 'https://schema.org/NewCondition'
    }
  }
  if (product.value.brand?.name) {
    jsonLd.brand = { '@type': 'Brand', 'name': product.value.brand.name }
  }
  if (ratingValue > 0 && reviewCount > 0) {
    jsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      'ratingValue': ratingValue.toFixed(1),
      'reviewCount': reviewCount
    }
  }
  return jsonLd
})
useHead({
  link: computed(() => {
    const links: { rel: string, href: string, as?: string, fetchpriority?: string }[] = []
    if (lcpImage.value) {
      links.push({ rel: 'preload', as: 'image', href: lcpImage.value, fetchpriority: 'high' })
    }
    if (canonicalUrl.value) {
      links.push({ rel: 'canonical', href: canonicalUrl.value })
    }
    return links
  }),
  script: computed(() =>
    productJsonLd.value
      ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(productJsonLd.value) }]
      : []
  )
})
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

    if (type === 'percentage') {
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
const seoDescription = computed(() => {
  const price = currentPriceData.value.price
  return product.value?.short_description ? `${price ? formatAmount(price) + ' ' + t('common.sum') + ' -' : ''} ${product.value?.short_description?.[locale.value]}` : product.value?.description?.[locale.value] || 'Product description'
})
useSeoMeta({
  'title': () => (product.value?.name as any)?.[locale.value] || 'Product Details',
  'ogTitle': () => (product.value?.name as any)?.[locale.value] || 'Product Details',
  'description': () => seoDescription.value,
  'ogDescription': () => seoDescription.value,
  'ogImage': () => product.value?.main_image || 'https://piyolamarket.uz/android-chrome-512x512.png',
  'ogUrl': () => canonicalUrl.value,
  'twitterCard': 'summary_large_image',
  'twitterTitle': () => (product.value?.name as any)?.[locale.value] || 'Product Details',
  'twitterDescription': () => seoDescription.value,
  'twitterImage': () => product.value?.main_image || 'https://piyolamarket.uz/android-chrome-512x512.png',
  // @ts-expect-error - Nuxt SEO types might be strict but standard allows simple strings for custom meta
  'ogType': 'product',
  'product:price:amount': () => currentSku.value?.sale_price || currentSku.value?.price || product.value?.skus?.[0]?.sale_price || product.value?.skus?.[0]?.price || '0',
  'product:price:currency': 'UZS'
})

const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''
const formatPrice = (val: number | string) => val.toLocaleString('uz-UZ')

onMounted(() => {
  productStore.getProviders()
  mounted.value = true
  if (!isMobile.value)
    cartStore.fetchCart()
})

watch(() => currentSku.value, (value) => {
  productStore.setProductSku(value)
  productStore.setProduct(product.value as Product)
}, { immediate: true, deep: true })

watch(paymentType, (val) => {
  if (val === 'cash' && providers.value?.[0] && !paymentMethod.value) {
    paymentMethod.value = providers.value[0].code
  }
})

const openDrawer = (isAbout?: boolean) => {
  if (isAbout) isOpenAboutModal.value = true
  else isDrawerOpen.value = true
}
</script>

<template>
  <div class="bg-white">
    <template v-if="isMobile">
      <div class="relative">
        <!--    mobile -->
        <div
          v-if="product"
          class="pb-18 space-y-2"
        >
          <div class="bg-white p-4 sm:p-6 rounded-b-2xl">
            <LazyMobileProductGallery
              hydrate-on-visible
              :product="product"
              :active-sku="currentSku"
            />
          </div>
          <div class="relative z-20 bg-gray-50 space-y-2">
            <div class="relative z-20 mt-2 pt-2">
              <UContainer class="bg-white py-4 rounded-2xl">
                <MobileProductInfo
                  :product="product"
                  :current-sku="currentSku"
                  :current-price-data="currentPriceData"
                />
              </UContainer>
            </div>
            <div
              class="relative z-20 rounded-2xl bg-white p-4 sm:px-6"
            >
              <CommonTab
                v-model="paymentType"
                class="mb-4"
                :items="tabItems"
                block
              />
              <LazyProductInstallmentCalculation
                v-if="paymentType === 'installment'"
                v-model:period="installmentPeriod"
                v-model:calculations="calculations"
                hydrate-on-visible
                :selected-sku="currentSku"
              />
              <div
                v-else
                class="flex flex-col"
              >
                <p class="text-sm text-gray font-normal">
                  {{ t('checkout.price') }}
                </p>
                <div class="flex items-center gap-1">
                  <div class="flex max-sm:flex-col sm:items-end sm:gap-3">
                    <span class="text-xl font-bold inline-block">
                      {{ priceFormatter(currentPriceData.price) }}
                    </span>
                    <div class="flex-y-center gap-3">
                      <span
                        v-if="currentPriceData.oldPrice"
                        class="text-xl text-neutral-400 line-through"
                      >
                        {{ priceFormatter(currentPriceData.oldPrice) }}
                      </span>
                      <span
                        v-if="currentPriceData.discountLabel"
                        class="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-lg"
                      >
                        {{ currentPriceData.discountLabel }}
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  v-if="providers?.length"
                  class="mt-5"
                >
                  <p class="text-sm font-normal">
                    {{ t('order.select_payment_method') }}
                  </p>
                  <URadioGroup
                    v-model="paymentMethod"
                    variant="card"
                    class="mt-2"
                    orientation="horizontal"
                    :ui="{
                      fieldset: 'flex gap-3 md:gap-5',
                      item: 'flex-1 sm:pr-6 rounded-2xl bg-gray-50 border-2 transition-all border-transparent cursor-pointer',
                      container: 'hidden'
                    }"
                    :items="providers"
                    value-key="code"
                  >
                    <template #label="{ item }">
                      <div class=" w-full sm:mx-auto max-sm:flex-row-reverse flex flex-col justify-between items-center">
                        <img
                          v-if="item.logo"
                          :src="item.logo"
                          :alt="item.name[locale]"
                          class="h-7  object-contain m-auto"
                        >
                      </div>
                    </template>
                  </URadioGroup>
                </div>
              </div>
            </div>

            <div class="relative z-20">
              <MobileProductVariants
                v-model="currentSku"
                :product="product"
              />
            </div>
            <div class="relative z-20">
              <MobileProductReview
                :product="product"
                :payment-data="{
                  installment: paymentType === 'installment' ? { active: !!calculations?.calculations?.length, duration: installmentPeriod } : undefined,
                  paymentType,
                  paymentMethod,
                  price: currentPriceData.price
                }"
              />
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
            <UContainer
              class=" pt-4 rounded-t-2xl overflow-hidden relative z-20 bg-white"
            >
              <LazySectionsSimilarProducts
                hydrate-on-visible
                :product-id="product?.id"
              />
            </UContainer>
          </div>

          <!-- Similar Products -->
        </div>
        <UContainer
          v-else
          class="flex-center h-screen"
        >
          <LazyAppEmpty :description="t('product.product_not_found_description')" />
        </UContainer>
        <div
          v-if="product && currentSku"
          class="w-full bg-white shadow-2xl rounded-t-2xl fixed bottom-0 left-0 z-60"
        >
          <!--          <div class="absolute -top-8 left-0 right-0 h-8 bg-linear-to-t from-white to-transparent pointer-events-none" /> -->
          <UContainer class="py-3 pb-6">
            <ProductAddToCart
              v-if="product && currentSku"
              :disabled="paymentType === 'cash' && !paymentMethod"
              :show-cart-button="false"
              is-order
              layout="flex"
              :product="product"
              :sku="currentSku"
              :installment="paymentType === 'installment' ? { active: !!calculations?.calculations?.length, duration: installmentPeriod } : undefined"
              :payment-type="paymentType === 'cash' ? paymentMethod : 'installment'"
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
              <div class="lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-5">
                <div class="col-span-1 xl:col-span-2 h-full ">
                  <LazyProductGallery
                    hydrate-on-visible
                    :product="product"
                    :active-sku="currentSku"
                  />
                </div>
                <div class="col-span-1 w-full ">
                  <ProductInfo
                    v-model="currentSku"
                    :product="product"
                    :current-price-data="currentPriceData"
                    @open-specs="isDrawerOpen = true"
                  />
                </div>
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
                hydrate-on-visible
                :product-id="product?.id"
              />
            </div>
            <div
              v-else
              class="text-center py-20"
            >
              <LazyAppEmpty :description="t('product.product_not_found_description')" />
            </div>
          </UContainer>
        </div>
      </div>
    </template>
    <UDrawer
      v-model:open="isDrawerOpen"
      :direction="!isMobile ? 'right' : 'bottom'"
      :handle="!!isMobile"
    >
      <template #content>
        <div
          ref="drawerContentRef"
          class="flex flex-col md:gap-2 md:bg-gray-50 md:max-w-150 max-md:max-h-[85dvh] max-md:min-h-[50dvh]"
        >
          <div class="flex items-center justify-between w-full bg-white rounded-b-2xl p-4 sm:p-6">
            <h2 class="text-xl font-bold text-neutral-900 ">
              {{ isAboutDrawer ? t('product.about_product') : t('product.specifications') }}
            </h2>
            <UButton
              v-if="!isMobile"
              variant="ghost"
              icon="i-heroicons-x-mark-20-solid"
              class="rounded-full"
              @click="isDrawerOpen = false"
            />
          </div>
          <div
            v-if="product"
            :class="{ 'overflow-y-auto': showScroll }"
            class="space-y-8 bg-white p-4 sm:p-6 grow rounded-2xl"
          >
            <div v-if="isAboutDrawer">
              <h3 class="text-base font-bold mb-4 text-neutral-900 ">
                {{ $t('product.characteristics') }}
              </h3>
              <p>{{ product.short_description[locale] }}</p>
            </div>
            <div v-else>
              <!-- Asosiy Ma'lumotlar (Main Specs) -->
              <div v-if="product.characteristics?.length">
                <h3 class="text-base font-bold mb-4 text-neutral-900 ">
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
                    <div class="text-neutral-900  font-medium text-sm text-right wrap-break-word min-w-0">
                      {{ spec.title[locale] }}
                    </div>
                  </div>
                </div>
              </div>
              <!-- Tavsif (Description) -->
              <div v-if="getLoc(product.description)">
                <h3 class="text-base font-bold mb-3 text-neutral-900 ">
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
            v-if="!isMobile"
            class="flex items-center justify-between w-full gap-4 bg-white rounded-t-2xl p-4 sm:p-6"
          >
            <div class="text-2xl font-semibold text-neutral-900 whitespace-nowrap">
              {{ formatPrice(useFixedPrice(price)) }} {{ t('common.sum') }}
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
    <ProductAboutModal
      v-model="isOpenAboutModal"
      :product="product"
    />
  </div>
</template>
