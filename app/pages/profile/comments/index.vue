<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import CommentModal from '~/components/Comment/CommentModal.vue'
import { ReviewService } from '~/services/review.api'
import type { IReviewResponse } from '~/types/review.types'

type Tabs = 'pending' | 'rated'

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
const content = ref<IReviewResponse[]>([])
const activeTab = ref<Tabs>('pending')

definePageMeta({
  middleware: ['checker'],
  layout: 'default',
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})
useSeoMeta({
  title: t('profile.comments')
})

onMounted(() => {
  if (route.query?.status === 'rated')activeTab.value = 'rated'
})
const getComments = async (params: any = {}) => {
  try {
    isLoading.value = true
    if (activeTab.value === 'rated') {
      const { data } = await ReviewService.getMyReviews()
      content.value = data
    } else {
      const { data } = await ReviewService.getPendingReviews()
      content.value = data
    }
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const openCommentModal = () => {
  modal.open()
}
watch(() => activeTab.value, (value, oldValue) => {
  if (value !== oldValue) {
    content.value = []
    if (value === 'rated')
      router.replace({ query: { status: value } })
    else router.replace({ query: { status: undefined } })
    getComments()
  }
}, { immediate: true })
</script>

<template>
  <div>
    <div class="md:hidden">
      <MobilePageHeader
        :title="t('profile.comments')"
        left-btn-url="/profile"
      >
        <template #content>
          <AppTabs
            v-model="activeTab"
            :content="false"
            :items="tabs"
            :ui="{ trigger: 'flex-1 sm:min-w-30 data-[state=active]:text-neutral-900!' }"
          />
        </template>
      </MobilePageHeader>
      <div>
        <div
          class="flex flex-col gap-2 pb-2"
        >
          <MobileCommentCard
            v-for="card in content"
            :key="`comment-card-${card.id}`"
            :review="card"
            :is-rated="activeTab === 'rated'"
          />

          <template v-if="isLoading">
            <UContainer
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
              class="bg-white py-4 rounded-2xl"
            >
              <OrdersCardSkeleton
                class="h-40 rounded-[20px]"
              />
            </UContainer>
          </template>
        </div>
        <div
          v-if="!content.length && !isLoading"
          class=" bg-white rounded-2xl py-14 flex justify-center"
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
    <div class="max-md:hidden p-4 md:p-6 rounded-3xl bg-secondary-50">
      <div class="flex justify-between items-center mb-4">
        <h1 class="text-black text-xl font-semibold ">
          {{ $t('profile.comments') }}
        </h1>
        <AppTabs
          v-model="activeTab"
          :content="false"
          :items="tabs"
        />
      </div>
      <div>
        <div
          v-if="isLoading"
        >
          <div
            v-if="activeTab === 'pending'"
            class="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            <OrdersCardSkeleton
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
              class="h-[160px] rounded-[20px]"
            />
          </div>
          <div
            v-else
            class="space-y-4"
          >
            <OrdersCardSkeleton
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
              class="h-[224px] rounded-[20px]"
            />
          </div>
        </div>
        <!--    content.data && !isLoading   -->
        <div
          v-else-if="content.length"
        >
          <div
            v-if="activeTab === 'pending'"
            class="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            <CommentCard
              v-for="card in content"
              :key="`comment-card-${card.id}`"
              @click="openCommentModal(card)"
            />
          </div>
          <div
            v-else
            class="space-y-4"
          >
            <CommentRatedCard
              v-for="card in content"
              :key="`comment-rated-card-${card.id}`"
              :review="card"
            />
          </div>
        </div>
        <div v-else>
          <UEmpty
            variant="naked"
            size="xl"
            icon="i-heroicons-solid-chat-bubble-left-right"
            :title="$t('profile.no_reviews')"
          />
        </div>
      </div>
    </div>
  </div>
</template>
