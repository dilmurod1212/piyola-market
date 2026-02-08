<script setup lang="ts">
import RateIcons from '~/components/Common/RateIcons.vue'
import type { IReviewResponse } from '~/types/review.types'

const { locale, t } = useI18n()

interface Props {
  review: IReviewResponse
  isRated?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  isRated: false
})

const handleRating = (rate: number): void => {
  console.log(rate)
}
</script>

<template>
  <NuxtLinkLocale :to="isRated ? '' : `/profile/comments/${review?.product.slug}`">
    <UContainer class="bg-white rounded-2xl py-4 sm:py-6">
      <!-- Header: Status, Date, Images -->
      <div class="flex justify-between items-start gap-5">
        <div class="flex flex-col gap-1 sm:gap-2">
          <h2
            v-if="!isRated"
            class="font-semibold"
          >
            {{ t('product.did_you_like') }}
          </h2>
          <!-- Order Number -->
          <h3 class="text-sm font-normal">
            {{ review?.product.name[locale] }}
          </h3>

          <RateIcons
            class="gap-1!"
            icon-class="text-2xl!"
            :rate="review.score"
            :disabled="isRated"
            @select="handleRating"
          />

          <!-- Product Images (stacked) -->
        </div>
        <div class="flex items-center shrink-0">
          <NuxtImg
            :src="review?.product?.main_image"
            alt="Product"
            class="w-[66px] h-[88px] rounded-xl object-cover bg-secondary-200"
          />
        </div>
      </div>
      <div
        v-if="isRated"
        class="mt-3"
      >
        <p class="text-sm">
          {{ review?.comment }}
        </p>
        <div
          v-if="review.images.length"
          class="mt-4 flex gap-2 flex-wrap"
        >
          <NuxtImg
            v-for="image in review.images"
            :key="image"
            :src="image"
            class="bg-secondary-100 rounded-lg w-12 h-16 object-cover"
          />
        </div>
      </div>
    </UContainer>
  </NuxtLinkLocale>
</template>
