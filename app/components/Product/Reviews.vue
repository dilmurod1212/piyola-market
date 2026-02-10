<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import RateIcons from '~/components/Common/RateIcons.vue'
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
    <div
      v-if="reviews.length"
      class="space-y-4"
    >
      <div class="flex gap-3 overflow-x-auto">
        <UCarousel
          v-slot="{ item }"
          :items="images"
          class="w-full"
          :ui="{
            item: 'basis-auto ps-2 md:ps-2.5 first:ps-0',
            container: 'ms-0 gap-0'
          }"
          :autoplay="false"
        >
          <div class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl overflow-hidden bg-gray-100 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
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

      <!-- Review List -->
      <UCarousel
        v-slot="{ item }"
        :items="reviews"
        :arrows="reviews.length > 3"
        class="w-full"
        :prev="{ icon: 'i-heroicons-arrow-left', size: 'lg' }"
        :next="{ icon: 'i-heroicons-arrow-right', size: 'lg' }"
        :ui="{
          item: 'basis-full md:basis-2/3 lg:basis-1/3 ps-2 md:ps-2.5 first:ps-0',
          container: 'ms-0 gap-0 py-0.5'
        }"
        :autoplay="false"
      >
        <div
          class="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div class="flex gap-3 mb-3">
            <UAvatar
              :alt="item.user.avatar"
              size="xl"
            />
            <div>
              <h3 class="font-medium text-sm">
                {{ item.user.name }}
              </h3>
              <RateIcons
                :rate="item.score"
                disabled
                class="gap-0.5!"
                icon-class="w-5 h-5"
              />
            </div>
          </div>

          <div class=" mt-2">
            <p class="text-sm line-clamp-2">
              {{ item.comment }}
            </p>
          </div>
        </div>
      </UCarousel>

      <div class="inline-flex">
        <AppButton
          :to="`/products/${props.product.id}/review`"
          label="Show all reviews"
          color="gray"
          class="h-12!"
        />
      </div>
    </div>
  </div>
</template>
