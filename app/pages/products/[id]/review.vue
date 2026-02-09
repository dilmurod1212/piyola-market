<script setup lang="ts">
import RateIcons from '~/components/Common/RateIcons.vue'

interface Review {
  name: string
  variant: string
  rating: number
  date: string
  text: string
  images?: string[]
}

const { t } = useI18n()
const localePath = useLocalePath()

withDefaults(defineProps<{
  images?: string[]
  reviews?: Review[]
}>(), {
  images: () => [
    'https://picsum.photos/seed/img1/150/200',
    'https://picsum.photos/seed/img2/150/200',
    'https://picsum.photos/seed/img3/150/200',
    'https://picsum.photos/seed/img4/150/200',
    'https://picsum.photos/seed/img5/150/200',
    'https://picsum.photos/seed/img6/150/200',
    'https://picsum.photos/seed/img7/150/200',
    'https://picsum.photos/seed/img8/150/200',
    'https://picsum.photos/seed/img9/150/200',
    'https://picsum.photos/seed/img10/150/200',
    'https://picsum.photos/seed/img7/150/200',
    'https://picsum.photos/seed/img8/150/200',
    'https://picsum.photos/seed/img9/150/200',
    'https://picsum.photos/seed/img10/150/200'
  ],
  reviews: () => [
    {
      name: 'Лидия',
      variant: 'Темно-Серый, Антрацитовый',
      rating: 5,
      date: 'Bugun, 15:45',
      text: 'Для Детей, Которые Вечно В Снежки Играют, Самое То 👍. Очень Тёплые. Спасибо Производителю И Вайлдберриз. Рекомендую.'
    },
    {
      name: 'Лидия',
      variant: 'Темно-Серый, Антрацитовый',
      rating: 5,
      date: '15-iyun, 08:45',
      text: 'Для Детей, Которые Вечно В Снежки Играют, Самое То 👍. Очень Тёплые. Спасибо Производителю И Вайлдберриз. Рекомендую.',
      images: ['https://picsum.photos/seed/rev1/150/200']
    }
  ]
})
const breadcrumbs = computed(() => {
  return [
    { label: t('header.home'), to: localePath('/'), icon: '' },
    { label: 'product-slug' },
    { label: t('common.reviews') }
  ]
})
</script>

<template>
  <div class="bg-muted md:min-h-screen">
    <UContainer>
      <div class="py-6">
        <AppBreadcrumbs :items="breadcrumbs" />
      </div>
    </UContainer>
    <div class=" flex flex-col gap-4 max-w-4xl mx-auto">
      <!-- Images Carousel Card -->
      <div class="bg-white rounded-3xl p-6 hover:shadow-sm transition-shadow duration-200">
        <h3 class="text-xl font-bold mb-4">
          Rasmlar
        </h3>
        <UCarousel
          v-slot="{ item }"
          :items="images"
          arrows
          :prev="{ icon: 'i-heroicons-arrow-left', size: 'lg', ui: { base: 'border-none! shadow-sm' } }"
          :next="{ icon: 'i-heroicons-arrow-right', size: 'lg' }"
          :ui="{
            item: 'basis-auto ps-2.5 first:ps-0',
            container: 'ms-0 gap-0'
          }"
        >
          <div class="w-[75px] h-[100px] rounded-xl overflow-hidden bg-gray-100 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <NuxtImg
              :src="item"
              width="75"
              height="100"
              fit="cover"
              loading="lazy"
              class="w-full h-full object-cover"
            />
          </div>
        </UCarousel>
      </div>

      <!-- Review Cards -->
      <div
        v-for="(review, index) in reviews"
        :key="index"
        class="bg-white rounded-3xl p-6 hover:shadow-sm transition-shadow duration-200"
      >
        <!-- Header -->
        <div class="flex justify-between items-start mb-4">
          <div class="flex items-center gap-4">
            <UAvatar
              icon="i-heroicons-solid-user"
              size="3xl"
              :ui="{ icon: 'text-gray-400' }"
            />
            <div>
              <p class="font-bold text-xl">
                {{ review.name }}
              </p>
              <p class="text-sm text-gray mt-0.5">
                {{ review.variant }}
              </p>
            </div>
          </div>
          <div class="text-right">
            <div
              class="flex gap-0.5 justify-end mb-1"
            >
              <RateIcons
                :rate="review.rating"
                class="gap-px!"
                icon-class="w-5 h-5"
                disabled
              />
            </div>
            <p class="text-sm text-gray">
              {{ review.date }}
            </p>
          </div>
        </div>

        <!-- Review Text -->
        <p class="font-normal leading-relaxed ">
          {{ review.text }}
        </p>

        <!-- Review Images -->
        <div
          v-if="review.images?.length"
          class="flex gap-2.5 mt-3.5"
        >
          <div
            v-for="(img, imgIndex) in review.images"
            :key="imgIndex"
            class="w-[75px] h-[100px] rounded-xl overflow-hidden bg-gray-100"
          >
            <NuxtImg
              :src="img"
              width="75"
              height="100"
              fit="cover"
              loading="lazy"
              class="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
