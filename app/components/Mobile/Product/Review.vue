<script setup lang="ts">
import type { Product } from '~/types/product.types'

const { t } = useI18n()

// Props - real projectda API'dan keladi
defineProps<{
  product: Product
}>()

// Mock data - dynamic
const reviewSummary = ref({
  rating: 4.8,
  totalReviews: 15,
  images: [
    'https://picsum.photos/seed/rev1/100/100',
    'https://picsum.photos/seed/rev2/100/100',
    'https://picsum.photos/seed/rev3/100/100'
  ]
})

// Truncate text
const truncateText = (text: string, maxLength: number = 150) => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <!-- Summary Section -->
    <UContainer class="bg-white flex items-center rounded-2xl justify-between py-4">
      <!-- Rating & Count -->
      <div class="flex flex-col gap-1">
        <div class="flex items-center gap-1">
          <IconStar class="text-lg mb-1" />
          <span class=" font-bold">
            {{ product.rating }}
          </span>
        </div>
        <span class="text-sm text-gray">
          {{ product.reviews_count }} {{ t('common.reviews') }}
        </span>
      </div>

      <!-- Review Images -->
      <NuxtLinkLocale
        :to="`/products/${product.id}/review`"
        class="flex items-center"
      >
        <NuxtImg
          v-for="(img, idx) in reviewSummary.images.slice(0, 3)"
          :key="idx"
          :src="img"
          alt="Review image"
          class="w-9 h-12 rounded-lg object-cover not-first:-ml-4 border-2 border-white"
        />
      </NuxtLinkLocale>
    </UContainer>

    <!-- Reviews Carousel -->
    <!--    <UCarousel -->
    <!--      v-slot="{ item }" -->
    <!--      :items="reviews" -->
    <!--      :options="{ -->
    <!--        align: 'start', -->
    <!--        containScroll: false, -->
    <!--        dragFree: true -->
    <!--      }" -->
    <!--      :ui="{ -->
    <!--        container: 'px-4 sm:px-6 gap-2', -->
    <!--        viewport: 'pr-1', -->
    <!--        item: 'basis-[80%] sm:basis-[60%] md:sm:basis-[40%] ps:0 p-0' -->
    <!--      }" -->
    <!--    > -->
    <!--      <div class="bg-white border border-neutral-100 rounded-2xl p-4 h-full"> -->
    <!--        &lt;!&ndash; Header: Name & Rating &ndash;&gt; -->
    <!--        <div class="flex items-center justify-between mb-3"> -->
    <!--          <span class="text-base font-semibold text-neutral-900"> -->
    <!--            {{ item.userName }} -->
    <!--          </span> -->
    <!--          <div class="flex items-center gap-0.5"> -->
    <!--            <UIcon -->
    <!--              v-for="star in item.rating" -->
    <!--              :key="star" -->
    <!--              name="i-heroicons-star-solid" -->
    <!--              class="w-4 h-4 text-neutral-900" -->
    <!--            /> -->
    <!--          </div> -->
    <!--        </div> -->

    <!--        &lt;!&ndash; Comment &ndash;&gt; -->
    <!--        <p class="text-sm text-neutral-600 leading-relaxed line-clamp-4"> -->
    <!--          {{ truncateText(item.comment) }} -->
    <!--        </p> -->
    <!--      </div> -->
    <!--    </UCarousel> -->
  </div>
</template>
