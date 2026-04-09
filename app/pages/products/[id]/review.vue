<script setup lang="ts">
import RateIcons from '~/components/Common/RateIcons.vue'
import { useIntersectionObserver, useWindowSize } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { IProductReview } from '~/types/review.types'
import isToday from 'dayjs/plugin/isToday'
import type { IAvatar } from '~/types/common.types'
import { useAvatarChecker } from '#imports'

const { checkAvatar } = useAvatarChecker()
const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
const dayjs = useDayjs()
const productStore = useProductStore()

dayjs.extend(isToday)

const breadcrumbs = computed(() => {
  return [
    { label: t('header.home'), to: localePath('/'), icon: '' },
    // { label: 'product-slug' },
    { label: t('common.reviews') }
  ]
})
const isLoading = ref<boolean>(true)
const reviews = ref<IProductReview[]>([])
const images = ref<string[]>([])
const loadMoreTarget = ref<HTMLElement | null>(null)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)

definePageMeta({
  layoutProps: {
    showMobileHeader: false,
    showMobileNavigation: false
  }
})
useSeoMeta({
  title: t('common.reviews')
})
useHead({
  meta: [
    { name: 'theme-color', content: '#fff' }
  ]
})
onMounted(() => {
  getReview()
})

watch([reviews, isLoading], async () => {
  const reviewId = route.query.reviewId
  if (!reviewId || isLoading.value) return

  await nextTick()

  const el = document.getElementById(`review-${reviewId}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}, { once: true })

const getReview = async (isLoadMore?: boolean | undefined) => {
  try {
    const param = {
      page: page.value,
      limit: 10
    }
    isLoading.value = true
    const { data, total: totalItems, last_page } = await ProductService.getReview(Number(route.params.id), param)
    if (isLoadMore) {
      reviews.value = [...reviews.value, ...data]
    } else {
      reviews.value = data
    }
    data.forEach((review) => {
      images.value = [...images.value, ...review.images]
    })
    total.value = totalItems
    lastPage.value = last_page
  } finally {
    isLoading.value = false
  }
}
const formatDate = (isoDate: string): string => {
  const date = dayjs(isoDate)
  if (date.isToday()) {
    return `${t('common.today')}, ${date.format('HH:mm')}`
  }
  return date.format('DD-MMMM, HH:mm')
}
useIntersectionObserver(
  loadMoreTarget,
  (entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting && !isLoading.value && page.value < lastPage.value) {
      page.value++
      getReview(true)
    }
  },
  { threshold: 0 }
)
</script>

<template>
  <div class="bg-muted min-h-dvh max-md:pb-28">
    <UContainer v-if="!isMobile">
      <div class="py-6">
        <AppBreadcrumbs :items="breadcrumbs" />
      </div>
    </UContainer>
    <MobilePageHeader
      :title="t('common.reviews')"
      class="bg-white!"
    />
    <template v-if="isLoading && !reviews.length">
      <div class="max-w-4xl w-full mx-auto space-y-4">
        <div
          class="bg-white rounded-[20px] md:rounded-3xl p-4 md:p-6"
        >
          <USkeleton class="h-5 w-[150px]" />
          <div class="flex gap-2 mt-4 overflow-hidden">
            <USkeleton
              v-for="item in 6"
              :key="`image-skeleto-${item}`"
              class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl shrink-0"
            />
          </div>
        </div>
        <div class="bg-white rounded-[20px] md:rounded-3xl p-4 md:p-6 space-y-4">
          <div class="flex-y-center gap-2">
            <USkeleton class="h-12 w-12 rounded-full" />
            <div class="space-y-1">
              <USkeleton class="h-6 w-[180px]" />
              <USkeleton class="h-4 w-[140px]" />
            </div>
          </div>
          <div class="space-y-1">
            <USkeleton class="h-5 w-2/3" />
            <USkeleton class="h-5 w-full" />
            <USkeleton class="h-5 w-3/4" />
          </div>
          <div class="flex gap-2 overflow-hidden">
            <USkeleton
              v-for="item in 6"
              :key="`image-skeleto-${item}`"
              class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl shrink-0"
            />
          </div>
        </div>
      </div>
    </template>
    <div
      v-else-if="reviews.length"
      class="flex flex-col gap-2 md:gap-4 max-w-4xl mx-auto"
    >
      <!-- Images Carousel Card -->
      <div
        v-if="images.length"
        class="bg-white rounded-[20px] md:rounded-3xl p-4 md:p-6 hover:shadow-sm transition-shadow duration-200"
      >
        <h3 class="text-xl font-bold mb-4">
          {{ t('common.images') }}
        </h3>
        <LazyProductReviewImagesCarousel
          :images="images"
        />
      </div>

      <!-- Review Cards -->
      <div
        v-for="(review, index) in reviews"
        :id="`review-${review.id}`"
        :key="index"
        class="bg-white rounded-[20px] md:rounded-3xl  hover:shadow-sm transition-shadow duration-200 overflow-hidden"
      >
        <div class="p-4 md:p-6">
          <!-- Header -->
          <div class="flex justify-between items-start mb-4">
            <div class="flex items-center gap-4">
              <UAvatar
                :src="checkAvatar(review.user?.avatar as IAvatar || review.fake_avatar)"
                icon="i-heroicons-solid-user"
                size="3xl"
                :ui="{ icon: 'text-gray-400' }"
              />
              <div>
                <p class="font-semibold md:font-bold md:text-xl">
                  {{ review.user?.name || review.fake_name || t('profile.user') }}
                </p>
                <!--              <p class="max-md:hidden text-sm text-gray mt-0.5"> -->
                <!--                {{ review.variant }} -->
                <!--              </p> -->
                <p class="text-sm text-gray">
                  {{ formatDate(review.created_at) }}
                </p>
              </div>
            </div>
            <div class="text-right">
              <div
                class="flex flex-col gap-0.5 justify-end mb-1"
              >
                <RateIcons
                  :rate="review.score"
                  class="gap-px!"
                  icon-class="w-5 h-5"
                  disabled
                />
                <div
                  v-if="review.is_pinned"
                  class="flex items-center justify-end gap-1 text-xs md:text-sm mt-1 text-gray"
                >
                  <UIcon name="i-lucide-pin" />
                  <p>{{ t('common.pinned') }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Review Text -->
          <p class="font-normal leading-relaxed">
            {{ review.comment }}
          </p>

          <!-- Review Images -->
          <div
            v-if="review.images?.length"
            class="flex gap-2.5 mt-4"
          >
            <div
              v-for="(img, imgIndex) in review.images"
              :key="imgIndex"
              class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl overflow-hidden bg-gray-100"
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
        <div
          v-if="review.replies.length"
          class="p-4 md:p-6 bg-[#F2F9FF]"
        >
          <div
            v-for="reply in review.replies"
            :key="reply.id"
          >
            <div class="flex items-center gap-2">
              <UAvatar
                v-if="reply.user?.avatar"
                :src="checkAvatar(reply.user?.avatar as IAvatar)"
                icon="i-heroicons-solid-user"
                size="xl"
                :ui="{ icon: 'text-gray-400' }"
              />
              <div
                v-else
                class="rounded-full w-10 h-10 bg-white p-1 flex-center"
              >
                <NuxtImg
                  src="/logo/logo.svg"
                  class="w-full"
                />
              </div>

              <div>
                <p class="font-semibold">
                  {{ reply.user?.name }}
                </p>
              </div>
            </div>
            <div class="mt-1">
              <div v-dompurify-html="reply.comment" />
            </div>
          </div>
        </div>
      </div>
      <template v-if="isLoading">
        <div class="max-w-4xl w-full mx-auto space-y-4 py-4">
          <div
            v-if="!reviews.length"
            class="bg-white rounded-[20px] md:rounded-3xl p-4 md:p-6"
          >
            <USkeleton class="h-5 w-[150px]" />
            <div class="flex gap-2 mt-4 overflow-hidden">
              <USkeleton
                v-for="item in 6"
                :key="`image-skeleto-${item}`"
                class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl shrink-0"
              />
            </div>
          </div>
          <div class="bg-white rounded-[20px] md:rounded-3xl p-4 md:p-6 space-y-4">
            <div class="flex-y-center gap-2">
              <USkeleton class="h-12 w-12 rounded-full" />
              <div class="space-y-1">
                <USkeleton class="h-6 w-[180px]" />
                <USkeleton class="h-4 w-[140px]" />
              </div>
            </div>
            <div class="space-y-1">
              <USkeleton class="h-5 w-2/3" />
              <USkeleton class="h-5 w-full" />
              <USkeleton class="h-5 w-3/4" />
            </div>
            <div class="flex gap-2 overflow-hidden">
              <USkeleton
                v-for="item in 6"
                :key="`image-skeleto-${item}`"
                class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl shrink-0"
              />
            </div>
          </div>
        </div>
      </template>
    </div>
    <UContainer v-else>
      <AppEmpty :title="t('product.reviews_not_found')" />
    </UContainer>
    <div
      ref="loadMoreTarget"
      class="h-4 md:h-8 bg-transparent"
    />

    <div class="md:hidden w-full bg-white shadow-2xl rounded-t-2xl fixed bottom-0 left-0 z-60">
      <div class="absolute -top-8 left-0 right-0 h-8 bg-linear-to-t from-white to-transparent pointer-events-none" />
      <UContainer class="py-3 pb-6">
        <!--        <p class="text-xl font-medium mb-1"> -->
        <!--          {{ productStore.currentSku?.sale_price ? formatAmount(productStore.currentSku.sale_price) : formatAmount(productStore.currentSku?.price || 0) }} {{ t('common.sum') }} -->
        <!--        </p> -->
        <ProductAddToCart
          :show-cart-button="false"
          is-order
          layout="flex"
          :product="productStore.product"
          :sku="productStore.currentSku"
        />
      </UContainer>
    </div>
  </div>
</template>
