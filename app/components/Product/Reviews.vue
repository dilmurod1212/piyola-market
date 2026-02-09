<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import RateIcons from '~/components/Common/RateIcons.vue'

const { t } = useI18n()
const props = defineProps<{
  product: Product
}>()

const isLoading = ref<boolean>(false)
// Mock Reviews
const reviews = [
  { id: 1, user: 'User Name', date: '27 June, 2025', rating: 5, comment: 'Razmeri mos keldi zo\'r ekan', cons: 'Kamchiliklari yo\'q' },
  { id: 2, user: 'User Name', date: '22 June, 2025', rating: 4, comment: 'Yaxshi, lekin biroz kech keldi', cons: 'Yetkazib berish sekin' }
]

// Mock Photos
const photos = [
  '/placeholder.png', '/placeholder.png', '/placeholder.png', '/placeholder.png'
]

onMounted(() => {
  getReview()
})

const getReview = async () => {
  try {
    isLoading.value = true
    const { data } = await ProductService.getReview(props.product.id)
    console.log(data)
  } catch (e) {

  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-2xl font-semibold">
      {{ t('common.reviews') }}
    </h2>

    <div class="flex items-end gap-4 ">
      <div class="flex items-center gap-2">
        <span class="text-2xl font-medium">{{ product.rating.slice(0, -1) }}</span>
        <UIcon
          name="i-heroicons-star-solid"
          class="w-5 h-5 text-black dark:text-white"
        />
      </div>
      <div class="mb-0.5">
        {{ product.reviews_count }} {{ t('common.reviews') }}
      </div>
    </div>

    <!-- Review Photos -->
    <div class="flex gap-3 overflow-x-auto">
      <div
        v-for="(photo, i) in photos"
        :key="i"
        class="w-[75px] h-[100px] rounded-xl bg-neutral-100 overflow-hidden shrink-0"
      >
        <AppImg
          :src="photo"
          class="w-full h-full object-cover"
        />
      </div>
    </div>

    <!-- Review List -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="review in reviews"
        :key="review.id"
        class="bg-white rounded-2xl p-4 shadow"
      >
        <div class="flex gap-3 mb-3">
          <UAvatar
            :alt="review.user"
            size="xl"
          />
          <div>
            <h3 class="font-medium text-sm">
              {{ review.user }}
            </h3>
            <RateIcons
              :rate="review.rating"
              disabled
              class="gap-0.5!"
              icon-class="w-5 h-5"
            />
          </div>
        </div>

        <div class=" mt-2">
          <p class="text-sm line-clamp-2">
            {{ review.comment }}
          </p>
        </div>
      </div>
    </div>

    <div class="inline-flex">
      <AppButton
        :to="`/products/${props.product.id}/review`"
        label="Show all reviews"
        color="gray"
        class="h-12!"
      />
    </div>
  </div>
</template>
