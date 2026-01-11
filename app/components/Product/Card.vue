<script setup lang="ts">
import type { Product } from '~/types/product.types'

const { locale } = useI18n()

const props = defineProps<{
  product: Product
}>()

const isFavorite = ref(false)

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

const secondImage = computed(() => images.value[1] || null)

const price = computed(() => {
  // Assuming simple product logic or taking the first SKU price
  const mainSku = props.product.skus?.[0]
  if (mainSku) {
    return Number(mainSku.sale_price)
  }
  return 0
})

const formatPrice = (value: number) => {
  return value.toLocaleString('uz-UZ')
}
</script>

<template>
  <NuxtLinkLocale
    to="/"
    class="group relative flex flex-col max-w-[232px] transition-all duration-500 rounded-xl bg-white dark:bg-neutral-900 border border-transparent dark:hover:border-neutral-700"
  >
    <!-- Image Container with Magic -->
    <div class="relative w-full aspect-232/309 rounded-xl overflow-hidden bg-white dark:bg-neutral-900">
      <!-- Main Carousel (Base Layer) -->
      <UCarousel
        :items="images"
        :ui="{
          item: 'basis-full',
          dots: 'end-2',
          dot: 'w-2 h-2'
        }"
        dots
        class="h-full relative z-0"
      >
        <template #default="{ item }">
          <div class="w-full h-full overflow-hidden">
            <NuxtImg
              :src="item"
              :alt="(props.product.name as any)[locale]"
              class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              loading="lazy"
            />
          </div>
        </template>
      </UCarousel>

      <!-- Second Image Overlay (The "Swap" Magic) -->
      <div
        v-if="secondImage"
        class="absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out pointer-events-none"
      >
        <NuxtImg
          :src="secondImage"
          alt=""
          class="w-full h-full object-cover transition-transform duration-[2000ms] ease-out group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Shine Effect (The "Wow" Flash) -->
      <div class="absolute inset-0 z-20 pointer-events-none bg-gradient-to-tr from-transparent via-white/30 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out" />

      <!-- Favorite Button -->
      <button
        class="absolute top-3 right-3 z-30 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-neutral-900 shadow-sm transition-all duration-300 hover:bg-white hover:scale-110 active:scale-95"
        @click.stop="isFavorite = !isFavorite"
      >
        <UIcon
          :name="isFavorite ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
          class="w-5 h-5 transition-colors duration-300"
          :class="{ 'text-red-500': isFavorite, 'text-neutral-400 group-hover:text-neutral-900': !isFavorite }"
        />
      </button>
    </div>

    <!-- Product Details -->
    <div class="pt-4 px-3 pb-4">
      <div class="flex items-start justify-between gap-2 mb-2">
        <p class="font-bold text-[18px] md:text-[20px] leading-tight text-neutral-900 dark:text-white">
          {{ formatPrice(price) }} <span class="text-xs font-medium text-neutral-500 align-top">UZS</span>
        </p>
      </div>

      <div class="group/title">
        <div class="text-sm md:text-[15px] leading-snug text-neutral-500 dark:text-neutral-400 line-clamp-2 transition-colors duration-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">
          {{ (props.product.name as any)[locale] }}
        </div>
      </div>
    </div>
  </NuxtLinkLocale>
</template>
