<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import type { IProductReview } from '~/types/review.types'

const { t } = useI18n()

const props = defineProps<{
  product: Product
}>()

const isLoading = ref<boolean>(false)
const reviews = ref<IProductReview[]>([])
const images = ref<string[]>([])

onMounted(() => {
  getReview()
})

const getReview = async () => {
  try {
    isLoading.value = true
    const { data } = await ProductService.getReview(props.product.id, { limit: 4 })
    reviews.value = data

    data.forEach((review) => {
      images.value = [...images.value, ...review.images]
    })
  } catch (e) {

  } finally {
    isLoading.value = false
  }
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
        v-if="images.length"
        :to="`/products/${product.id}/review`"
        class="flex items-center"
      >
        <NuxtImg
          v-for="(img, idx) in images.slice(0, 3)"
          :key="idx"
          :src="img"
          alt="Review image"
          class="w-9 h-12 rounded-lg object-cover not-first:-ml-4 border-2 border-white"
        />
      </NuxtLinkLocale>
    </UContainer>
  </div>
</template>
