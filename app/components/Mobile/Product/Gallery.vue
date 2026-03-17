<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { useI18n } from 'vue-i18n'
import { formatAmount } from '~/utils'

const props = defineProps<{
  product: Product
  activeSku?: ProductSku
}>()

const { locale, t } = useI18n()
const router = useRouter()

const previewIndex = ref(0)
const previewOpen = ref(false)

const badges = computed(() => props.product.badges.filter(badge => badge.id !== 4))
const discounts = computed((): Map<number, string> => {
  const skus = props.product.skus
  const discountMap = new Map<number, string>()

  if (!skus?.length) return discountMap

  skus.forEach((sku) => {
    if (Number(formatAmount(sku.discount || 0)) === 0 || !sku.discount) return
    if (sku.discount_type === 'percentage') {
      discountMap.set(sku.id, `-${formatAmount(sku.discount)}%`)
    } else {
      discountMap.set(sku.id, `-${formatAmount(sku.discount)} ${t('common.sum')}`)
    }
  })

  return discountMap
})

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
const openPreview = (index: number) => {
  previewIndex.value = index
  previewOpen.value = true
}
</script>

<template>
  <div class="relative">
    <UCarousel
      ref="carousel"
      v-slot="{ item, index }"
      :items="images"
      :ui="{
        item: 'basis-full flex h-full',
        container: 'rounded-2xl items-stretch'
      }"
      class="w-full aspect-[3/4] rounded-xl overflow-hidden"
      @select="onSelect"
    >
      <AppImg
        :src="item"
        :alt="(product.name as any)[locale]"
        class="w-full h-full object-cover"
        draggable="false"
        quality="80"
        width="600"
        height="800"
        @click="openPreview(index)"
      />
    </UCarousel>

    <!-- Back Button -->

    <div
      class="absolute w-full bottom-0 rigt-0 p-2 z-20 flex justify-between items-end"
    >
      <div class="flex-y-center gap-1 rounded-full py-1 px-2 bg-white">
        <button
          v-for="(_, idx) in images"
          :key="idx"
          :aria-label="`carousel-dot-${idx}`"
          class="transition-all duration-300"
          :class="activeIndex === idx
            ? 'w-5 h-1.5 bg-neutral-900 rounded-full'
            : 'w-1.5 h-1.5 bg-neutral-300 rounded-full'"
          @click="selectImage(idx)"
        />
      </div>
      <div
        class="flex items-start flex-col gap-1"
      >
        <UBadge
          v-for="badge in badges"
          :key="badge.id"
          class=""
          :ui="{ base: `px-1 py-0.5 bg-[#ED3131] gap-0.5 ${badge.icon ? 'pr-1.5' : ''}` }"
          :icon="badge.icon ? `i-lucide-${badge.icon}` : null"
          :style="{ backgroundColor: badge.bg_color, color: badge.text_color }"
        >
          {{ badge.name[locale] }}
        </UBadge>
        <!--        <UBadge -->
        <!--          v-if="activeSku?.id && discounts.has(activeSku.id)" -->
        <!--          size="lg" -->
        <!--          :ui="{ base: 'px-1 py-0.5 bg-[#ED3131] gap-0.5' }" -->
        <!--        > -->
        <!--          {{ discounts.get(activeSku?.id) }} -->
        <!--        </UBadge> -->
      </div>
    </div>
    <button
      aria-label="arrow left"
      class="absolute top-4 left-4 "
    >
      <AppGlassCard
        size="xs"
        class="flex-center bg-white w-10 h-10"
        rounded
        glass
        @click="goBack"
      >
        <UIcon
          name="i-heroicons-arrow-left"
          class="w-5 h-5 text-neutral-900 dark:text-white"
        />
      </AppGlassCard>
    </button>

    <!-- Actions (Favorite & Share) -->
    <MobileProductActions :product="product" />
    <LazyProductMediapreview
      v-model:index="previewIndex"
      v-model:open="previewOpen"
      :initial-index="previewIndex"
      :product="product"
      :active-sku="activeSku"
    />
    <!-- Indicators -->
  </div>
</template>
