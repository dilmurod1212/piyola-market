<script setup lang="ts">
import type { IReviewProduct } from '~/types/review.types'
import RateIcons from '~/components/Common/RateIcons.vue'
import { ReviewService } from '~/services/review.api'

const { t, locale } = useI18n()
const toast = useToast()

const emit = defineEmits<{
  (e: 'rated'): void
}>()

const props = defineProps<{
  review: IReviewProduct
}>()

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
    emit('rated')
  } catch (err) {
    currentRate.value = 0
  }
}
</script>

<template>
  <div class="p-4 bg-tima-50 rounded-[20px] w-full flex gap-4 cursor-pointer">
    <div class="shrink-0">
      <AppImg
        :src="review.main_image"
        class="w-[100px] h-full object-cover rounded-xl"
        alt="product-image"
      />
    </div>
    <div>
      <h2 class="text-base font-semibold  mb-1">
        {{ t('product.did_you_like') }}
      </h2>

      <p class="text-sm font-normal mb-2 line-clamp-2">
        {{ review.name[locale] }}
      </p>

      <!--      <div class="flex items-center gap-3 mb-2 text-gray text-sm"> -->
      <!--        <span class=" ">Rangi: Jigarrang</span> -->
      <!--        <span class=" ">O'lchami: 43</span> -->
      <!--      </div> -->
      <RateIcons
        v-model="currentRate"
        class="gap-1!"
        icon-class="text-3xl!"
        @select="handleRating"
      />
    </div>
  </div>
</template>
