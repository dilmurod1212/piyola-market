<script setup lang="ts">
import type { IProductBadge, Product, ProductSku } from '~/types/product.types'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  product: Product
  activeSku?: ProductSku
}>()

const { locale } = useI18n()
const router = useRouter()

const firstBadge = computed((): IProductBadge | null => props.product?.badges?.length ? props.product.badges[0] as IProductBadge : null)

const images = computed(() => {
  const imgs: string[] = []

  if (props.activeSku) {
    if (props.activeSku.main_image) imgs.push(props.activeSku.main_image)
    if (props.activeSku.images?.length) imgs.push(...props.activeSku.images)
  }

  if (imgs.length === 0) {
    if (props.product.main_image) imgs.push(props.product.main_image)
    if (props.product.product_images?.length) imgs.push(...props.product.product_images)
  }

  return imgs.length ? imgs : ['/placeholder.png']
})

const carousel = ref()
const activeIndex = ref(0)

watch(images, () => {
  activeIndex.value = 0
  if (carousel.value?.emblaApi) {
    carousel.value.emblaApi.scrollTo(0)
  }
})

function onSelect(index: number) {
  activeIndex.value = index
}

const selectImage = (index: number) => {
  activeIndex.value = index
  if (carousel.value?.emblaApi) {
    carousel.value.emblaApi.scrollTo(index)
  }
}

const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="relative">
    <UCarousel
      ref="carousel"
      v-slot="{ item }"
      :items="images"
      :ui="{
        item: 'basis-full',
        container: 'rounded-2xl'
      }"
      class="w-full aspect-[3/4] rounded-xl overflow-hidden"
      @select="onSelect"
    >
      <NuxtImg
        :src="item"
        :alt="(product.name as any)[locale]"
        class="w-full h-full object-cover"
        draggable="false"
      />
    </UCarousel>

    <!-- Back Button -->
    <UBadge
      v-if="firstBadge"
      class="absolute bottom-1 right-1 z-20 rounded-lg"
      :icon="firstBadge.icon"
      :ui="{ base: '' }"
      :style="{ backgroundColor: firstBadge.bg_color, color: firstBadge.text_color }"
    >
      {{ firstBadge.name[locale] }}
    </UBadge>
    <button
      class="absolute top-4 left-4 w-10 h-10 flex items-center justify-center bg-white rounded-full active:scale-95 transition-transform"
      @click="goBack"
    >
      <UIcon
        name="i-heroicons-arrow-left"
        class="w-5 h-5 text-neutral-900 dark:text-white"
      />
    </button>

    <!-- Actions (Favorite & Share) -->
    <MobileProductActions :product="product" />

    <!-- Indicators -->
    <div class="absolute bottom-4 left-4 flex items-center gap-1.5 bg-white/90 dark:bg-neutral-800/90 backdrop-blur-sm rounded-full px-2.5 py-1.5">
      <button
        v-for="(_, idx) in images"
        :key="idx"
        class="transition-all duration-300"
        :class="activeIndex === idx
          ? 'w-5 h-1.5 bg-neutral-900 dark:bg-white rounded-full'
          : 'w-1.5 h-1.5 bg-neutral-300 dark:bg-neutral-600 rounded-full'"
        @click="selectImage(idx)"
      />
    </div>
  </div>
</template>
