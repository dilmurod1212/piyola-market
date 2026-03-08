<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import CommentModal from '~/components/Comment/CommentModal.vue'
import { ReviewService } from '~/services/review.api'
import type { IReviewProduct, IReviewResponse } from '~/types/review.types'
import { useIntersectionObserver } from '@vueuse/core'
import { useDevice } from '#imports'

type Tabs = 'pending' | 'rated'

const { isMobile } = useDevice()
const route = useRoute()
const router = useRouter()
const overlay = useOverlay()
const { t } = useI18n()

const modal = overlay.create(CommentModal)

const tabs = ref<TabsItem[]>([
  {
    label: t('profile.pending_reviews'),
    value: 'pending'
  },
  {
    label: t('profile.rated'),
    value: 'rated'
  }
])

const isLoading = ref<boolean>(false)
const myReview = ref<IReviewResponse[]>([])
const pendingReview = ref<IReviewProduct[]>([])
const activeTab = ref<Tabs>(route.query?.status as Tabs || 'pending')
const loadMoreTarget = ref<HTMLElement | null>(null)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)

definePageMeta({
  middleware: ['checker'],
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})
useSeoMeta({
  title: t('profile.comments')
})

const getComments = async (isLoadMore?: boolean | undefined) => {
  try {
    const param = {
      page: page.value,
      limit: 10
    }
    isLoading.value = true
    if (activeTab.value === 'rated') {
      const { data, total: totalItems, last_page } = await ReviewService.getMyReviews(param)
      if (isLoadMore) {
        myReview.value = [...myReview.value, ...data]
      } else
        myReview.value = data
      total.value = totalItems
      lastPage.value = last_page
    } else {
      const { data, total: totalItems, last_page } = await ReviewService.getPendingReviews(param)
      if (isLoadMore) {
        pendingReview.value = [...pendingReview.value, ...data]
      } else
        pendingReview.value = data
      total.value = totalItems
      lastPage.value = last_page
    }
  } finally {
    isLoading.value = false
  }
}
watch(() => activeTab.value, (value, oldValue) => {
  if (value !== oldValue) {
    myReview.value = []
    pendingReview.value = []
    page.value = 1
    if (value === 'rated')
      router.replace({ query: { status: value } })
    else router.replace({ query: { status: undefined } })
    getComments()
  }
}, { immediate: true })

const openCommentModal = async (review: IReviewProduct, rate?: number) => {
  const res = await modal.open({ review, rate })
  if (res) activeTab.value = 'rated'
}

useIntersectionObserver(
  loadMoreTarget,
  (entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting && !isLoading.value && page.value < lastPage.value) {
      page.value++
      getComments(true)
    }
  },
  { threshold: 0 }
)
</script>

<template>
  <div>
    <template v-if="isMobile">
      <MobilePageHeader
        :title="t('profile.comments')"
        left-btn-url="/profile"
      >
        <template #content>
          <AppTabs
            v-model="activeTab"
            :content="false"
            :items="tabs"
            :ui="{ trigger: 'flex-1 sm:min-w-30 data-[state=active]:text-neutral-900!', indicator: 'bg-secondary-300 rounded-full', list: 'bg-white! rounded-full' }"
          />
        </template>
      </MobilePageHeader>
      <div>
        <UContainer
          class="flex flex-col gap-2 pb-2"
        >
          <template v-if="activeTab === 'pending'">
            <MobileCommentCard
              v-for="card in pendingReview"
              :key="`comment-card-${card.id}`"
              :review="card"
            />
          </template>
          <template v-else>
            <MobileCommentRatedCard
              v-for="card in myReview"
              :key="`comment-card-${card.id}`"
              :review="card"
            />
          </template>

          <template v-if="isLoading">
            <div
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
            >
              <OrdersCardSkeleton
                class="h-40 rounded-[20px]"
              />
            </div>
          </template>
        </UContainer>
        <UContainer
          v-if="!myReview.length && !pendingReview.length && !isLoading"
        >
          <div class=" bg-white rounded-2xl py-14 flex justify-center">
            <UEmpty
              variant="naked"
              size="xl"
              icon="i-heroicons-solid-chat-bubble-left-right"
              :title="$t('profile.no_reviews')"
            />
          </div>
        </UContainer>
      </div>
    </template>
    <template v-else>
      <div class="">
        <div class="flex justify-between items-center mb-4">
          <h1 class="text-primary text-xl font-semibold ">
            {{ $t('profile.comments') }}
          </h1>
          <AppTabs
            v-model="activeTab"
            :ui="{
              indicator: 'rounded-lg bg-secondary-300',
              list: 'rounded-xl bg-white'
            }"
            :content="false"
            :items="tabs"
          />
        </div>
        <div>
          <!--    content.data && !isLoading   -->
          <div>
            <div
              v-if="activeTab === 'pending'"
              class="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <CommentCard
                v-for="review in pendingReview"
                :key="`comment-card-${review.id}`"
                :review="review"
                @click="openCommentModal(review)"
                @rated="rate => openCommentModal(review, rate)"
              />
              <template v-if="isLoading">
                <OrdersCardSkeleton
                  v-for="item in 4"
                  :key="`order-card-skeleton-${item}`"
                  class="h-[160px] rounded-[20px]"
                />
              </template>
            </div>
            <div
              v-else
              class="space-y-4"
            >
              <CommentRatedCard
                v-for="review in myReview"
                :key="`comment-rated-card-${review.id}`"
                :review="review"
              />
              <template v-if="isLoading">
                <OrdersCardSkeleton
                  v-for="item in 4"
                  :key="`order-card-skeleton-${item}`"
                  class="h-[224px] rounded-[20px]"
                />
              </template>
            </div>
          </div>
          <div
            v-if="!pendingReview.length && !myReview.length && !isLoading"
            class="bg-white rounded-2xl py-14 flex justify-center"
          >
            <UEmpty
              variant="naked"
              size="xl"
              icon="i-heroicons-solid-chat-bubble-left-right"
              :title="$t('profile.no_reviews')"
            />
          </div>
        </div>
      </div>
    </template>
    <div
      ref="loadMoreTarget"
      class="h-4 md:h-8"
    />
  </div>
</template>
