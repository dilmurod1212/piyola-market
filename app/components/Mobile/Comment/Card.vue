<script setup lang="ts">
import RateIcons from '~/components/Common/RateIcons.vue'
import type { IReviewProduct, IReviewResponse } from '~/types/review.types'
import { ReviewService } from '~/services/review.api'

const { locale, t } = useI18n()
const toast = useToast()

interface Props {
  review: IReviewProduct
  isRated?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  isRated: false
})

const currentRate = ref<number>(0)
const handleRating = async (rate: number) => {
  const payload = {
    score: rate

  }
  try {
    const res = await ReviewService.createReview(props.review.id, payload)
    toast.add({
      title: res.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
  } catch (err) {
    currentRate.value = 0
  }
}
</script>

<template>
  <NuxtLinkLocale :to="`/profile/comments/${review?.id}`">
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
            {{ review?.name[locale] }}
          </h3>
          <div @click.stop.prevent>
            <RateIcons
              v-model="currentRate"
              class="gap-1!"
              icon-class="text-2xl!"
              @select="handleRating"
            />
          </div>

          <!-- Product Images (stacked) -->
        </div>
        <div class="flex items-center shrink-0">
          <AppImg
            :src="review?.main_image"
            alt="Product"
            class="w-[66px] h-[88px] rounded-xl object-cover bg-secondary-200"
          />
        </div>
      </div>
    </UContainer>
  </NuxtLinkLocale>
</template>
