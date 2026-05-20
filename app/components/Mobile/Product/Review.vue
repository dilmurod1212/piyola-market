<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import type { IProductReview } from '~/types/review.types'
import RateIcons from '~/components/Common/RateIcons.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const props = defineProps<{
  product: Product
  paymentData: {
    paymentMethod: string
    paymentType: 'installment' | 'cash'
    installment: { active: boolean, duration: number } | undefined
    price: number
  }
}>()

const paymentInfo = useCookie('payment')
const skuId = useCookie('skuId')
const isLoading = ref<boolean>(false)
const reviews = ref<IProductReview[]>([])
const images = ref<string[]>([])

onMounted(() => {
  getReview()
})

const getReview = async () => {
  try {
    isLoading.value = true
    const { data } = await ProductService.getReview(props.product.id, { limit: 5 })
    reviews.value = data

    data.forEach((review) => {
      images.value = [...images.value, ...review.images]
    })
  } finally {
    isLoading.value = false
  }
}

const navigateToReview = async (id: number | null) => {
  if (id)
    navigateTo(localePath(`/products/${props.product.id}/review?reviewId=${id}`))
  else
    navigateTo(localePath(`/products/${props.product.id}/review`))
  console.log('paymentData', props.paymentData)
  paymentInfo.value = props.paymentData
  skuId.value = route.query.skuId as string
}
</script>

<template>
  <div
    class=""
  >
    <!-- Summary Section -->
    <div
      v-if="product.reviews_count"
      class=""
    >
      <div
        class="cursor-pointer"
        @click="() => navigateToReview(null)"
      >
        <UContainer

          class="bg-white flex items-center rounded-2xl justify-between py-4"
        >
          <!-- Rating & Count -->
          <div
            class="flex flex-col gap-1"
          >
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
          <div
            v-if="images.length"
            class="flex items-center"
          >
            <NuxtImg
              v-for="(img, idx) in images.slice(0, 3)"
              :key="idx"
              :src="img"
              alt="Review image"
              width="75"
              height="100"
              fit="cover"
              format="webp"
              quality="60"
              loading="lazy"
              sizes="75px"
              class="w-9 h-12 rounded-lg object-cover not-first:-ml-4 border-2 border-white"
            />
          </div>
        </UContainer>
      </div>
      <UCarousel
        v-slot="{ item }"
        :items="reviews"
        class="w-full"
        :ui="{
          item: 'basis-[85%] sm:basis-[70%] ps-2 md:ps-2.5 first:ps-0 flex',
          container: 'ms-0 gap-0 mt-2 items-stretch',
          viewport: 'px-4 sm:px-6'
        }"
        :autoplay="false"
        wheel-gestures
        drag-free
      >
        <div
          class="bg-white rounded-2xl cursor-pointer p-4 shadow-sm hover:shadow-md transition-all duration-200 w-full flex flex-col gap-2"
          @click="() => navigateToReview(item.id)"
        >
          <div class="flex-center-between">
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

          <div
            v-if="item.comment"
            class="flex-1"
          >
            <div
              class="text-sm line-clamp-4"
              v-html="cleanHTMLContent(item.comment)"
            />
          </div>
        </div>
      </UCarousel>
    </div>
    <div
      v-else
      class=" rounded-2xl bg-white p-4 flex flex-col gap-2 items-center"
    >
      <UIcon
        name="i-heroicons-solid-chat-bubble-left-right"
        class="w-8 h-8 text-gray"
      />
      <h2 class=" font-semibold">
        {{ t('main.no_reviews_yet') }}
      </h2>
    </div>
  </div>
</template>
