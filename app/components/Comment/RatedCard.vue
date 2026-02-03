<script setup lang="ts">
import type { IReviewResponse } from '~/types/review.types'
import RateIcons from '~/components/Common/RateIcons.vue'

interface Props {
  review: IReviewResponse
  isRated?: boolean
}

const { locale } = useI18n()
const props = withDefaults(defineProps<Props>(), {
  isRated: false
})
</script>

<template>
  <div class="p-4 bg-tima-50 rounded-[20px] w-full flex gap-4">
    <div class="shrink-0">
      <NuxtImg
        class="w-[100px] h-[133px] object-cover rounded-xl"
        :src="review?.product?.main_image"
        alt="product-image"
      />
    </div>
    <div class="space-y-3">
      <h2 class="text-sm font-semibold">
        {{ review?.product.name[locale] }}
      </h2>

      <div class="flex gap-3 items-center">
        <div class="flex items-center gap-0.5">
          <RateIcons
            :rate="review.score"
            class="gap-1!"
            icon-class="text-2xl!"
            disabled
          />
        </div>

        <div class=" text-gray text-sm">
          <span class=" ">{{ $dayjs(review.updated_at).format('DD/MM/YYYY') }}</span>
        </div>
      </div>
      <p class="text-sm">
        <span class="">{{ review.comment }}</span>
      </p>
      <div class="flex gap-2">
        <NuxtImg
          v-for="image in review.images"
          :key="`comment-img-${image}`"
          :src="image"
          class="w-12 h-16 rounded-lg object-cover"
        />
      </div>
    </div>
  </div>
</template>
