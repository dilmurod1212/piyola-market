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

const price = computed(() => {
  // Assuming simple product logic or taking the first SKU price
  const mainSku = props.product.skus?.[0]
  if (mainSku) {
    // Price comes as string "150000.0000", parse it
    return Number(mainSku.price)
  }
  return 0
})

const formatPrice = (value: number) => {
  return value.toLocaleString('uz-UZ')
}
</script>

<template>
  <div class="group relative flex flex-col max-w-[232px]">
    <!-- Image Carousel -->
    <div class="relative w-full aspect-232/309 rounded-[13px] overflow-hidden bg-neutral-100 dark:bg-neutral-800">
      <UCarousel
        :items="images"
        :ui="{
          item: 'basis-full'
        }"
        indicators
        class="h-full"
      >
        <template #default="{ item }">
          <NuxtImg
            :src="item"
            :alt="(props.product.name as any)[locale]"
            class="w-full h-full object-cover"
            draggable="false"
            loading="lazy"
          />
        </template>
      </UCarousel>

      <!-- Favorite Button -->
      <button
        class="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm text-neutral-900 hover:bg-white transition-colors"
        @click.stop="isFavorite = !isFavorite"
      >
        <UIcon
          :name="isFavorite ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
          class="w-5 h-5"
          :class="{ 'text-red-500': isFavorite }"
        />
      </button>
    </div>

    <!-- Product Details -->
    <div class="pt-4 px-3 pb-3 rounded-[13px]">
      <p class="font-semibold text-[20px] leading-6 text-neutral-900 dark:text-white mb-2">
        {{ formatPrice(price) }} UZS
      </p>

      <div class="text-base text-neutral-500 dark:text-neutral-400 mb-2 line-clamp-1">
        {{ (props.product.name as any)[locale] }}
      </div>

      <!-- Colors (Future Impl) -->
      <!-- <div class="flex items-center gap-1.5" v-if="props.product.colors"> ... </div> -->
    </div>
  </div>
</template>
