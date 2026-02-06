<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { useCommonStore } from '~/stores/common'

const { locale, t } = useI18n()

const props = defineProps<{
  product: Product
}>()

const commonStore = useCommonStore()

const isOriginal = computed((): boolean => props.product?.is_original)
const badges = computed(() => props.product?.badges?.filter(badge => badge.id !== 4))

const discount = computed(() => {
  const skus = props.product.skus
  if (!skus?.length) return null

  let maxDiscount = 0
  let maxDiscountSku: ProductSku | null = null

  skus.forEach((sku) => {
    const discountValue = Number(sku.discount) || 0
    if (discountValue > maxDiscount) {
      maxDiscount = discountValue
      maxDiscountSku = sku
    }
  })

  if (!maxDiscountSku || maxDiscount === 0) return null

  if (maxDiscountSku?.discount_type === 'percent') {
    return `-${maxDiscount}%`
  } else {
    return `-${formatAmount(maxDiscount)} ${t('common.sum')}`
  }
})

const images = computed(() => {
  const imgs: string[] = []
  if (props.product.main_image) {
    imgs.push(props.product.main_image)
  }
  if (props.product.product_images?.length) {
    imgs.push(...props.product.product_images)
  }
  return imgs.length ? imgs : ['/placeholder.png'] // Fallback
})

const price = computed(() => {
  // Assuming simple product logic or taking the first SKU price
  const mainSku = props.product.skus?.[0]
  if (mainSku) {
    return Number(mainSku.sale_price)
  }
  return 0
})
const loadedImages = ref<Set<string>>(new Set())

const onImageLoad = (src: string) => {
  loadedImages.value = new Set([...loadedImages.value, src])
}

const isLoaded = (src: string) => loadedImages.value.has(src)

const formatPrice = (value: number) => {
  return value.toLocaleString('uz-UZ')
}
</script>

<template>
  <NuxtLinkLocale
    :to="`/products/${product.slug}`"
    class="group relative flex flex-col transition-all duration-500 rounded-xl bg-white dark:bg-neutral-900 border border-transparent dark:hover:border-neutral-700"
  >
    <!-- Image Container with Magic -->
    <div
      class="relative w-full rounded-xl bg-white dark:bg-neutral-900"
      style="aspect-ratio: 232/309;"
    >
      <!-- Main Carousel (Base Layer) -->
      <UCarousel
        v-slot="{ item }"
        :items="images"
        loop
        :ui="{
          item: 'basis-full',
          dot: 'transition-all duration-300 h-1.5 w-1.5 rounded-full bg-gray-300! dark:bg-gray-600! data-[state=active]:w-4 data-[state=active]:bg-[#010101]! cursor-pointer z-30',
          dots: 'static! gap-1',
          controls: 'absolute -bottom-3! inset-x-12 z-10'
        }"
        dots
        class="h-full relative z-0"
      >
        <div class="w-full h-full rounded-xl overflow-hidden">
          <div class="relative w-full h-full rounded-xl overflow-hidden bg-neutral-100">
            <!-- Placeholder -->
            <img
              v-if="!isLoaded(item as string)"
              :src="placeholderImg"
              alt="Loading..."
              class="absolute inset-0 w-full h-full object-cover"
            >

            <!-- Actual Image -->
            <img
              :src="item as string"
              :alt="(props.product?.name as any)[locale]"
              class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
              width="232"
              height="309"
              @load="onImageLoad(item as string)"
            >
          </div>
          <!--          <img -->
          <!--            :src="item as string" -->
          <!--            :alt="(props.product?.name as any)[locale]" -->
          <!--            class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" -->
          <!--            loading="lazy" -->
          <!--            decoding="async" -->
          <!--            width="232" -->
          <!--            height="309" -->
          <!--            sizes="160px md:200px lg:232px" -->
          <!--          > -->
        </div>
      </UCarousel>
      <UBadge
        v-if="isOriginal"
        class="absolute top-1 left-1 z-20 "
        icon="i-heroicons-solid-check-badge"
        :ui="{ base: 'px-1 py-0.5 bg-[#3A7CFF] gap-0.5' }"
      >
        {{ 'Original' }}
      </UBadge>
      <div class="absolute bottom-1 left-1 z-20 inline-flex items-start flex-col gap-1">
        <UBadge
          v-for="badge in badges"
          :key="badge.id"
          class=""
          :ui="{ base: `px-1 py-0.5 bg-[#ED3131] gap-0.5 ${badge.icon ? 'pr-1.5' : ''}` }"
          :icon="badge.icon ? `i-heroicons-solid-${badge.icon}` : null"
          :style="{ backgroundColor: badge.bg_color, color: badge.text_color }"
        >
          {{ badge.name[locale] }}
        </UBadge>
        <UBadge
          v-if="discount"
          class=""
          :ui="{ base: 'px-1 py-0.5 bg-[#ED3131]' }"
        >
          {{ discount }}
        </UBadge>
      </div>
      <button
        type="button"
        class="absolute top-3 right-3 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-neutral-900 shadow-sm transition-all duration-300 hover:bg-white hover:scale-110 active:scale-95"
        @click.stop.prevent="commonStore.toggleFavorite(product)"
      >
        <UIcon
          :name="commonStore.favoriteIds.has(product.id) ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
          class="w-5 h-5 transition-colors duration-300"
          :class="{ 'text-red-500': commonStore.favoriteIds.has(product.id), 'text-neutral-400 group-hover:text-neutral-900': !commonStore.favoriteIds.has(product.id) }"
        />
      </button>
    </div>

    <!-- Product Details -->
    <div class="pt-4 px-3 pb-4">
      <div class="flex items-start justify-between gap-2 mb-2">
        <p class="font-bold text-[18px] md:text-[20px] leading-tight text-neutral-900 dark:text-white">
          {{ formatPrice(price) }} UZS
        </p>
      </div>

      <div class="group/title">
        <div class="text-sm md:text-[15px] leading-snug text-neutral-500 dark:text-neutral-400 line-clamp-2 transition-colors duration-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">
          {{ (props.product?.name as any)[locale] }}
        </div>
      </div>
    </div>
  </NuxtLinkLocale>
</template>

<style scoped>
/* Force indicators above magic overlays */
:deep(div[class*="absolute bottom"]) {
  z-index: 30 !important;
  pointer-events: auto;
}
</style>
