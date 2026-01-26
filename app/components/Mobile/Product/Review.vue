<script setup lang="ts">
const { t } = useI18n()

// Props - real projectda API'dan keladi
const props = defineProps<{
  productId?: number | string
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

const reviews = ref([
  {
    id: 1,
    userName: 'User Name',
    rating: 3,
    comment: 'I have a tourism mobile app that includes services such as tours, flights, hotels, eSIM, airport taxi, transfers, excursions, and car rental. I have a tourism mobile app that includes services such as tours, flights, hotels.',
    date: '2024-01-15'
  },
  {
    id: 2,
    userName: 'John Doe',
    rating: 5,
    comment: 'Excellent quality! The product exceeded my expectations. Fast delivery and great packaging. Would definitely recommend to others.',
    date: '2024-01-10'
  },
  {
    id: 3,
    userName: 'Sarah Smith',
    rating: 4,
    comment: 'Good product overall. The material is nice and comfortable. Slightly different from the picture but still satisfied with my purchase.',
    date: '2024-01-08'
  },
  {
    id: 4,
    userName: 'Alex Johnson',
    rating: 5,
    comment: 'Perfect fit and amazing quality. This is my second purchase and I am very happy. Customer service was also very helpful.',
    date: '2024-01-05'
  }
])

// Truncate text
const truncateText = (text: string, maxLength: number = 150) => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <!-- Summary Section -->
    <UContainer class="bg-white flex items-center rounded-2xl justify-between py-4 mt-2">
      <!-- Rating & Count -->
      <div class="flex flex-col gap-1">
        <div class="flex items-center gap-1">
          <IconStar class="text-lg mb-1" />
          <span class=" font-bold">
            {{ reviewSummary.rating }}
          </span>
        </div>
        <span class="text-sm text-gray">
          {{ reviewSummary.totalReviews }} Reviews
        </span>
      </div>

      <!-- Review Images -->
      <div class="flex items-center">
        <NuxtImg
          v-for="(img, idx) in reviewSummary.images.slice(0, 3)"
          :key="idx"
          :src="img"
          alt="Review image"
          class="w-9 h-12 rounded-lg object-cover not-first:-ml-4 border-2 border-white"
        />
      </div>
    </UContainer>

    <!-- Reviews Carousel -->
    <UCarousel
      v-slot="{ item }"
      :items="reviews"
      :options="{
        align: 'start',
        containScroll: false,
        dragFree: true
      }"
      :ui="{
        container: 'px-4 sm:px-6 gap-2',
        viewport: 'pr-1',
        item: 'basis-[80%] sm:basis-[60%] md:sm:basis-[40%] ps:0 p-0'
      }"
    >
      <div class="bg-white border border-neutral-100 rounded-2xl p-4 h-full">
        <!-- Header: Name & Rating -->
        <div class="flex items-center justify-between mb-3">
          <span class="text-base font-semibold text-neutral-900">
            {{ item.userName }}
          </span>
          <div class="flex items-center gap-0.5">
            <UIcon
              v-for="star in item.rating"
              :key="star"
              name="i-heroicons-star-solid"
              class="w-4 h-4 text-neutral-900"
            />
          </div>
        </div>

        <!-- Comment -->
        <p class="text-sm text-neutral-600 leading-relaxed line-clamp-4">
          {{ truncateText(item.comment) }}
        </p>
      </div>
    </UCarousel>
  </div>
</template>
