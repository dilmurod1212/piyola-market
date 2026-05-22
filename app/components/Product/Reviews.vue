<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import RateIcons from '~/components/Common/RateIcons.vue'
import type { IProductReview } from '~/types/review.types'
import { useAvatarChecker } from '#imports'
import type { IAvatar } from '~/types/common.types'

const { checkAvatar } = useAvatarChecker()
const localePath = useLocalePath()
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
  console.log(props.product.slug)
  try {
    isLoading.value = true
    const { data } = await ProductService.getReview(props.product.slug as string, { limit: 5 })
    reviews.value = data

    data.forEach((review) => {
      images.value = [...images.value, ...review.images]
    })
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
          class="w-5 h-5 text-primary dark:text-white"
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
      <LazyProductReviewImagesCarousel
        v-if="images.length"
        :images="images"
      />
      <!-- Review List -->
      <UCarousel
        v-slot="{ item }"
        :items="reviews"
        wheel-gestures
        :arrows="reviews.length > 3"
        class="w-full"
        :prev="{ icon: 'i-heroicons-arrow-left', size: 'lg' }"
        :next="{ icon: 'i-heroicons-arrow-right', size: 'lg' }"
        :ui="{
          item: 'basis-full md:basis-2/3 lg:basis-1/3 ps-2 md:ps-2.5 first:ps-0 flex',
          container: 'ms-0 gap-0 py-0.5 items-stretch'
        }"
        :autoplay="false"
      >
        <NuxtLinkLocale
          :to="`/products/${product.id}/review?reviewId=${item.id}`"
          class="bg-muted rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200 w-full flex flex-col"
        >
          <div class="flex gap-3 mb-3">
            <UAvatar
              :src="checkAvatar(item?.user?.avatar as IAvatar || item?.fake_avatar)"
              :alt="item.user?.name"
              icon="i-heroicons-solid-user"
              size="xl"
            />
            <div>
              <h3 class="font-medium text-sm">
                {{ item.user?.name || item.fake_name || t('profile.user') }}
              </h3>
              <RateIcons
                :rate="item.score"
                disabled
                class="gap-0.5!"
                icon-class="w-5 h-5"
              />
            </div>
          </div>

          <div
            v-if="item?.comment"
            class="mt-2 flex-1"
          >
            <div
              class="text-sm line-clamp-2"
              v-html="cleanHTMLContent(item.comment)"
            />
          </div>
        </NuxtLinkLocale>
      </UCarousel>

      <div class="inline-flex ">
        <UButton
          class="rounded-2xl h-12 px-6"
          :variant="'soft'"
          size="xl"

          :to="localePath(`/products/${props.product.slug}/review`)"
          :label="t('product.show_all_reviews')"
        />
      </div>
    </div>
    <div
      v-else
      class="mt-4 rounded-[20px] bg-[#F6F6F9] p-6 flex flex-col gap-4 items-center"
    >
      <div class="w-20 h-20 bg-white rounded-full flex-center">
        <UIcon
          name="i-heroicons-solid-chat-bubble-left-right"
          class="w-12 h-12 text-gray"
        />
      </div>
      <h2 class="text-xl font-semibold">
        {{ t('main.no_reviews_yet') }}
      </h2>
      <!--      <p class="text-sm font-normal max-w-md text-center"> -->
      <!--        Ushbu mahsulot haqida birinchilardan bo’lib fikr bildiring. Sizning fikringiz boshqalarga to’g’ri tanlov qilishga yordam beradi -->
      <!--      </p> -->
    </div>
  </div>
</template>
