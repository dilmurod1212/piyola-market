<script setup lang="ts">
import type { IProductBadge, Product } from '~/types/product.types'
import { useCommonStore } from '~/stores/common'

const { locale } = useI18n()

const props = defineProps<{
  product: Product
}>()

const commonStore = useCommonStore()

const firstBadge = computed((): IProductBadge | null =>
  props.product?.badges?.length ? props.product.badges[0] as IProductBadge : null
)

const images = computed(() => {
  const imgs: string[] = []
  if (props.product.main_image) {
    imgs.push(props.product.main_image)
  }
  if (props.product.product_images?.length) {
    imgs.push(...props.product.product_images)
  }
  return imgs.length ? imgs : ['/placeholder.png']
})

const price = computed(() => {
  const mainSku = props.product.skus?.[0]
  return mainSku ? Number(mainSku.sale_price) : 0
})

const formatPrice = (value: number) => {
  return value.toLocaleString('uz-UZ')
}

// ✅ src bo'yicha track qilish
const loadedImages = ref<Set<string>>(new Set())

const onImageLoad = (src: string) => {
  loadedImages.value = new Set([...loadedImages.value, src])
}

const isLoaded = (src: string) => loadedImages.value.has(src)
</script>

<template>
  <NuxtLinkLocale
    :to="`/products/${product.slug}`"
    class="group relative flex flex-col transition-all duration-500 rounded-xl bg-white border border-transparent"
  >
    <div
      class="relative w-full rounded-xl bg-neutral-100 overflow-hidden"
      style="aspect-ratio: 232/309;"
    >
      <UCarousel
        v-slot="{ item }"
        :items="images"
        loop
        :ui="{
          item: 'basis-full',
          dot: 'transition-all duration-300 h-1.5 w-1.5 rounded-full bg-gray-300! data-[state=active]:w-4 data-[state=active]:bg-[#010101]! cursor-pointer z-30',
          dots: 'static! gap-1',
          controls: 'absolute -bottom-3! inset-x-12 z-10'
        }"
        dots
        class="h-full relative z-0"
      >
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
      </UCarousel>

      <!-- Badge -->
      <UBadge
        v-if="firstBadge"
        class="absolute top-2 left-2 z-20"
        :icon="firstBadge.icon"
        :ui="{ base: 'px-2 py-1' }"
        :style="{ backgroundColor: firstBadge.bg_color, color: firstBadge.text_color }"
      >
        {{ firstBadge.name[locale] }}
      </UBadge>

      <!-- Favorite -->
      <button
        type="button"
        class="absolute top-3 right-3 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-sm transition-all duration-300 hover:bg-white hover:scale-110 active:scale-95"
        @click.stop.prevent="commonStore.toggleFavorite(product)"
      >
        <UIcon
          :name="commonStore.favoriteIds.has(product.id) ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
          class="w-5 h-5 transition-colors duration-300"
          :class="commonStore.favoriteIds.has(product.id) ? 'text-red-500' : 'text-neutral-400 group-hover:text-neutral-900'"
        />
      </button>
    </div>

    <!-- Product Details -->
    <div class="pt-4 px-3 pb-4">
      <p class="font-bold text-lg leading-tight text-neutral-900 mb-1">
        {{ formatPrice(price) }} UZS
      </p>
      <p class="text-sm leading-snug text-neutral-500 line-clamp-2 group-hover:text-primary-600 transition-colors">
        {{ (props.product?.name as any)[locale] }}
      </p>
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
