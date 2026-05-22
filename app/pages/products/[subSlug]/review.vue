<script setup lang="ts">
import RateIcons from '~/components/Common/RateIcons.vue'
import { useIntersectionObserver, useWindowSize } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { IProductReview } from '~/types/review.types'
import isToday from 'dayjs/plugin/isToday'
import type { IAvatar } from '~/types/common.types'
import { formatAmount, useAvatarChecker } from '#imports'
import { MobileDrawerReviewFilter } from '#components'
import type { Product } from '~/types/product.types'

interface PaymentInfo {
  paymentMethod: string
  paymentType: 'installment' | 'cash'
  installment: { active: boolean, duration: number } | undefined
  price: number
}

const config = useRuntimeConfig()
const overlay = useOverlay()
const { checkAvatar } = useAvatarChecker()
const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const hasFilter = computed(() => selectedOption.value !== 'newest' || withImages.value)
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
const dayjs = useDayjs()
const productStore = useProductStore()
const slug = useCookie('slug')
const paymentInfo = useCookie<PaymentInfo>('payment')
const skuId = useCookie('skuId')

dayjs.extend(isToday)
type SortOption = 'most_liked' | 'least_liked' | 'popular' | 'newest' | 'oldest'

const filterOptions = ref<{ label: string, value: SortOption }[]>([
  { label: t('review.newest'), value: 'newest' },
  // { label: t('review.most_liked'), value: 'most_liked' },
  // { label: t('review.least_liked'), value: 'least_liked' },
  { label: t('review.popular'), value: 'popular' },
  { label: t('review.oldest'), value: 'oldest' }
])

const productLoad = ref(false)
const isLoading = ref<boolean>(true)
const reviews = ref<IProductReview[]>([])
const images = ref<string[]>([])
const loadMoreTarget = ref<HTMLElement | null>(null)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
const withImages = ref<boolean>(false)
const selectedOption = ref<SortOption>('newest')
const loading = reactive<{ switch: boolean, select: boolean }>({
  switch: false,
  select: false
})

definePageMeta({
  layoutProps: {
    showMobileHeader: false,
    showMobileNavigation: false
  }
})
useHead({
  meta: [
    { name: 'theme-color', content: '#fff' }
  ]
})

const { data: product } = await useAsyncData<Product>(
  `product_${slug}`,
  (_nuxtApp, { signal }) => $fetch(`${config.public.apiBase}/v1/_c/products/${route.params.subSlug}`, { signal, lazy: true, server: true })
)

const productName = computed(() => (product.value?.name as any)?.[locale.value] || '')
const reviewTitle = computed(() =>
  productName.value
    ? t('review.seo_title', { name: productName.value })
    : t('common.reviews')
)
const reviewDescription = computed(() => {
  const name = productName.value
  if (!name) return t('main.description')
  const count = product.value?.reviews_count ?? 0
  return count > 0
    ? t('review.seo_description', { name, count })
    : t('review.seo_description_empty', { name })
})
const reviewCanonical = computed(() => {
  const s = product.value?.slug || (route.params.subSlug as string)
  if (!s) return ''
  return `https://piyolamarket.uz${localePath(`/products/${s}/review`)}`
})
const reviewJsonLd = computed(() => {
  if (!product.value) return null
  const rating = Number(product.value.rating || 0)
  const count = product.value.reviews_count || 0
  if (rating <= 0 || count <= 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': productName.value,
    'image': product.value.main_image,
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': rating.toFixed(1),
      'reviewCount': count
    }
  }
})
useSeoMeta({
  title: reviewTitle,
  description: reviewDescription,
  ogTitle: reviewTitle,
  ogDescription: reviewDescription,
  ogImage: () => product.value?.main_image || 'https://piyolamarket.uz/android-chrome-512x512.png',
  ogUrl: reviewCanonical,
  twitterCard: 'summary_large_image',
  twitterTitle: reviewTitle,
  twitterDescription: reviewDescription,
  twitterImage: () => product.value?.main_image || 'https://piyolamarket.uz/android-chrome-512x512.png'
})
useHead({
  link: computed(() => reviewCanonical.value ? [{ rel: 'canonical', href: reviewCanonical.value }] : []),
  script: computed(() => reviewJsonLd.value ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(reviewJsonLd.value) }] : [])
})
const breadcrumbs = computed(() => {
  return [
    { label: t('header.home'), to: localePath('/'), icon: '' },
    { label: product.value?.name[locale.value] ?? 'Product', to: localePath(`/products/${product.value?.slug}`) },
    { label: t('common.reviews') }
  ]
})
onMounted(() => {
  getReview()
  if (route.query.withImages) withImages.value = true
  if (route.query.sort) selectedOption.value = route.query.sort as SortOption
})

watch(() => product.value, (newData) => {
  if (newData) {
    product.value = newData
    if (newData.skus?.length) {
      const currentSku = skuId.value ? newData.skus.find(item => item.id === Number(skuId.value)) : newData.skus[0]
      productStore.setProduct(newData)
      productStore.setProductSku(currentSku)
    }
  }
}, { immediate: true })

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
    if (route.query.sort) param.sort = route.query.sort
    if (route.query.withImages) param.with_images = true
    isLoading.value = true
    const { data, total: totalItems, last_page } = await ProductService.getReview(route.params.subSlug as string, param)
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
    loading.switch = false
    loading.select = false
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
const openDrawer = async () => {
  const filterData: { withImages: boolean, selectedOption: SortOption } = await overlay.create(MobileDrawerReviewFilter).open({ options: filterOptions.value, initialValues: { withImages: withImages.value, selectedOption: selectedOption.value } })
  withImages.value = filterData.withImages
  selectedOption.value = filterData.selectedOption
  setRoute()
}
const setRoute = () => {
  router.replace({ query: { sort: selectedOption.value !== 'newest' ? selectedOption.value : undefined, withImages: withImages.value ? withImages.value : undefined } }).then(() => {
    getReview()
  })
}
const changeSwitch = () => {
  loading.switch = true
  setRoute()
}
const changeSelect = () => {
  loading.select = true
  setRoute()
}
</script>

<template>
  <div class="bg-muted min-h-dvh max-md:pb-28">
    <MobilePageHeader
      :title="t('common.reviews')"
      class="bg-white!"
    >
      <template #right>
        <UChip
          inset
          color="error"
          :ui="{ base: 'top-2 right-2' }"
          :show="hasFilter"
        >
          <UButton
            icon="i-heroicons-adjustments-horizontal"
            size="xl"
            class="rounded-full bg-muted"
            variant="ghost"
            @click="openDrawer"
          />
        </UChip>
      </template>
    </MobilePageHeader>
    <template v-if="(isLoading || productLoad) && !reviews.length">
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
      <div
        v-if="!isMobile"
        class="flex-center-between"
      >
        <AppBreadcrumbs
          class="max-md:hidden "
          :items="breadcrumbs"
          is-short-item
        />
        <div class="flex-y-center gap-4">
          <USwitch
            v-model="withImages"
            :loading="loading.switch"
            size="xl"
            :label="t('review.with_images')"
            @change="changeSwitch"
          />
          <USelect
            v-model="selectedOption"
            :items="filterOptions"
            :ui="{
              base: 'rounded-xl md:min-w-40'
            }"
            :loading="loading.select"
            size="xl"
            @update:model-value="changeSelect"
          />
        </div>
      </div>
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
          <div
            class="font-normal leading-relaxed"
            v-html="cleanHTMLContent(review.comment)"
          />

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
                :src="reply.user?.avatar ? checkAvatar(reply.user?.avatar as IAvatar) : '/android-chrome-192x192.png'"
                icon="i-heroicons-solid-user"
                size="xl"
                :ui="{ icon: 'text-gray-400' }"
              />

              <div>
                <p class="font-semibold">
                  {{ reply.user?.name }}
                </p>
              </div>
            </div>
            <div class="mt-1">
              <div v-html="reply.comment" />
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
        <div class="space-y-1 mb-2">
          <div
            class="flex-center-between"
          >
            <span class="text-gray text-sm"> {{ t('order.paymentInfo') }}</span>
            <p
              v-if="paymentInfo.paymentType === 'installment'"
              class="font-semibold"
            >
              {{ t('checkout.installment') }}
            </p>
            <p
              v-else
              class="font-semibold"
            >
              {{ t('checkout.online_payment') }}
            </p>
          </div>
          <div
            class="flex-center-between"
          >
            <span class="text-gray text-sm">{{ t('checkout.price') }} </span>
            <p
              v-if="paymentInfo.paymentType === 'installment'"
              class="font-semibold"
            >
              {{ t('checkout.installment_from_amount', { amount: formatAmount(ProductService.calculateProduct(paymentInfo.price).calculations.find(item => item.period === paymentInfo.installment?.duration)?.monthly_payment), month: paymentInfo.installment?.duration }) }}
            </p>
            <p
              v-else
              class="font-semibold"
            >
              {{ priceFormatter(paymentInfo.price) }}
            </p>
          </div>
        </div>
        <ProductAddToCart
          :show-cart-button="false"
          is-order
          layout="flex"
          :product="productStore.product"
          :sku="productStore.currentSku"
          :installment="paymentInfo.paymentType === 'installment' ? paymentInfo.installment : undefined"
          :payment-type="paymentInfo.paymentType === 'cash' ? paymentInfo.paymentMethod : 'installment'"
        />
      </UContainer>
    </div>
  </div>
</template>
