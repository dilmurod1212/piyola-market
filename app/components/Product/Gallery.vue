<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  product: Product
  activeSku?: ProductSku
}>()

const { locale } = useI18n()

// Combine main image + product images
const images = computed(() => {
  const imgs: string[] = []

  // Prefer Active SKU images if available
  if (props.activeSku) {
      if (props.activeSku.main_image) imgs.push(props.activeSku.main_image)
      if (props.activeSku.images?.length) imgs.push(...props.activeSku.images)
  }

  // Fallback to Product images if SKU has no images (or if no SKU)
  // Or should we APPEND product images? Usually SKU images replace product images.
  // User said "gallerydagi ramslar o'zgartiriladi", implying replacement.
  // But if SKU only has 1 main image, maybe we still want to show generic product images?
  // Let's stick to: If SKU has images, use them. If not, use product images.
  if (imgs.length === 0) {
      if (props.product.main_image) imgs.push(props.product.main_image)
      if (props.product.product_images?.length) imgs.push(...props.product.product_images)
  }

  return imgs.length ? imgs : ['/placeholder.png']
})

const carousel = ref()
const activeIndex = ref(0)

// Reset index when images change (e.g. SKU change)
watch(images, () => {
    activeIndex.value = 0
    if (carousel.value?.emblaApi) {
        carousel.value.emblaApi.scrollTo(0)
    }
})

function onClickPrev() {
  if (activeIndex.value > 0) {
    activeIndex.value--
  }
}

function onClickNext() {
  if (activeIndex.value < images.value.length - 1) {
    activeIndex.value++
  }
}

function onSelect(index: number) {
  activeIndex.value = index
}

const selectImage = (index: number) => {
  activeIndex.value = index
  if (carousel.value) {
    if (carousel.value.emblaApi) {
      carousel.value.emblaApi.scrollTo(index)
    } else if (carousel.value.select) {
      carousel.value.select(index)
    }
  }
}
</script>

<template>
  <div class="flex flex-col-reverse md:flex-row gap-3 h-full">
    <!-- Thumbs -->
    <div class="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto w-full md:w-auto md:h-[698px] scrollbar-hide py-1">
      <button
        v-for="(img, idx) in images"
        :key="idx"
        class="relative shrink-0 w-[75px] h-[100px] rounded-xl overflow-hidden border-2 transition-all duration-300"
        :class="activeIndex === idx ? 'border-primary-500' : 'border-transparent hover:border-neutral-200'"
        @click="selectImage(idx)"
      >
        <NuxtImg
          :src="img"
          alt="Thumbnail"
          class="w-full h-full object-cover"
        />
      </button>
    </div>

    <!-- Main Carousel -->
    <div class="flex-1 relative rounded-2xl bg-white dark:bg-neutral-800 md:h-[698px] group">
      <UCarousel
        ref="carousel"
        v-slot="{ item }"
        :items="images"
        :ui="{
          item: 'basis-full',
          container: 'rounded-2xl',
          prev: 'start-4!',
          next: 'end-4!'
        }"
        arrows
        :prev="{ onClick: onClickPrev }"
        :next="{ onClick: onClickNext }"
        class="h-full"
        @select="onSelect"
      >
        <NuxtImg
          :src="item"
          :alt="(props.product.name as any)[locale]"
          class="object-cover min-h-[698px]"
          draggable="false"
        />
      </UCarousel>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>
