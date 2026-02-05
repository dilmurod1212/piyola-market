<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { useI18n } from 'vue-i18n'
import { formatAmount } from '~/utils'

const props = defineProps<{
  product: Product
  activeSku?: ProductSku
}>()

const { locale, t } = useI18n()
const carousel = ref()
const activeIndex = ref(0)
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
const isOriginal = computed((): boolean => props.product?.is_original)
const badges = computed(() => props.product.badges.filter(badge => badge.id !== 4))
const discounts = computed((): Map<number, string> => {
  const skus = props.product.skus
  const discountMap = new Map<number, string>()

  if (!skus?.length) return discountMap

  skus.forEach((sku) => {
    if (Number(formatAmount(sku.discount || 0)) === 0 || !sku.discount) return
    if (sku.discount_type === 'percent') {
      discountMap.set(sku.id, `-${formatAmount(sku.discount)}%`)
    } else {
      discountMap.set(sku.id, `-${formatAmount(sku.discount)} ${t('common.sum')}`)
    }
  })

  return discountMap
})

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
    <div class="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto w-full md:w-auto scrollbar-hide py-1">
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
    <div class="flex-1 relative rounded-2xl bg-white dark:bg-neutral-800 group">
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
          class="object-cover rounded-2xl"
          draggable="false"
        />
      </UCarousel>
      <div class="absolute w-full top-0 rigt-0 p-2 z-20 flex justify-between items-end">
        <div class="flex gap-2">
          <UBadge
            v-if="activeSku?.id && discounts.has(activeSku.id)"
            size="lg"
            :ui="{ base: 'px-1 py-0.5 bg-[#ED3131] gap-0.5' }"
          >
            {{ discounts.get(activeSku?.id) }}
          </UBadge>
          <UBadge
            v-for="badge in badges"
            :key="badge.id"
            size="lg"
            :ui="{ base: `px-1 py-0.5 bg-[#ED3131] gap-0.5 ${badge.icon ? 'pr-1.5' : ''}` }"
            :icon="badge.icon ? `i-heroicons-solid-${badge.icon}` : null"
            :style="{ backgroundColor: badge.bg_color, color: badge.text_color }"
          >
            {{ badge.name[locale] }}
          </UBadge>
        </div>
        <UBadge
          v-if="isOriginal"
          size="lg"
          icon="i-heroicons-solid-check-badge"
          :ui="{ base: 'px-1 py-0.5 bg-[#3A7CFF] gap-0.5' }"
        >
          {{ 'Original' }}
        </UBadge>
      </div>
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
