<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { useI18n } from 'vue-i18n'
import { useWindowSize } from '@vueuse/core'

const props = defineProps<{
  product: Product
  activeSku?: ProductSku
}>()

const { width } = useWindowSize()
const isExtraLarge = computed(() => width.value >= 1280)
const { locale, t } = useI18n()
const carousel = ref()
const activeIndex = ref(0)
const previewIndex = ref(0)
const previewOpen = ref(false)
const badges = computed(() => props.product.badges.filter(badge => badge.id !== 4))
const images = computed(() => {
  const imgs: string[] = []

  // Prefer Active SKU images if available
  if (props.activeSku) {
    if (props.activeSku.main_image) imgs.push(props.activeSku.main_image)
    if (props.activeSku.images?.length) imgs.push(...props.activeSku.images)
  }

  if (imgs.length === 0) {
    if (props.product.main_image) imgs.push(props.product.main_image)
    if (props.product.product_images?.length) imgs.push(...props.product.product_images)
  }

  return imgs.length ? imgs : [placeholderImg]
})

// Reset index when images change (e.g. SKU change)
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
  if (carousel.value) {
    if (carousel.value.emblaApi) {
      carousel.value.emblaApi.scrollTo(index)
    } else if (carousel.value.select) {
      carousel.value.select(index)
    }
  }
}
const openPreview = (index: number) => {
  previewIndex.value = index
  previewOpen.value = true
}
</script>

<template>
  <div class="flex flex-col-reverse md:flex-row gap-3 h-full">
    <!-- Thumbs -->
    <div class="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:overflow-x-hidden w-full md:w-auto md:h-0 md:min-h-full scrollbar-hide py-1 shrink-0">
      <button
        v-for="(img, idx) in images"
        :key="idx"
        :aria-label="`gallery-image-selector-${idx}`"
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
    <div class="flex-1 relative rounded-2xl group min-h-0">
      <UCarousel
        ref="carousel"
        v-slot="{ item, index }"
        :items="images"
        :ui="{
          item: 'basis-full xl:basis-1/2',
          container: 'rounded-2xl items-stretch',
          prev: 'start-4!',
          next: 'end-4!'
        }"
        arrows
        :slides-to-scroll="isExtraLarge?2:1"
        class="h-full"
        @select="onSelect"
      >
        <NuxtImg
          :src="item"
          :alt="(props.product.name as any)[locale]"
          class="object-cover rounded-2xl w-full h-full"
          draggable="false"
          @click="openPreview(index)"
        />
      </UCarousel>
      <div class="absolute top-2 left-2 flex gap-2">
        <UBadge
          v-for="badge in badges"
          :key="badge.id"
          class="rounded-xl"
          size="lg"
          :ui="{ base: ` bg-[#ED3131] gap-0.5 ${badge.icon ? 'pr-1.5' : ''}` }"
          :icon="badge.icon ? `i-lucide-${badge.icon}` : null"
          :style="{ backgroundColor: badge.bg_color, color: badge.text_color }"
        >
          {{ badge.name[locale] }}
        </UBadge>
      </div>
      <div class="absolute top-2 right-2 flex gap-2">
        <AppGlassCard
          glass
          size="xs"
          class="p-1! bg-black/5!"
          rounded
        >
          <LazyAppFavoriteButton
            hydrate-on-visible
            :product="product"
          />
        </AppGlassCard>
      </div>
    </div>
    <!-- Media Preview -->
    <LazyProductMediapreview
      v-model:index="previewIndex"
      v-model:open="previewOpen"
      :initial-index="previewIndex"
      hydrate-on-visible
      :product="product"
      :active-sku="activeSku?.images?.length && activeSku"
    />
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
