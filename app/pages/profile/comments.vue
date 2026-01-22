<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import CommentModal from '~/components/Comment/CommentModal.vue'
import { ReviewService } from '~/services/review.api'

type Tabs = 'pending' | 'rated'

const overlay = useOverlay()
const { t } = useI18n()

const modal = overlay.create(CommentModal)

definePageMeta({
  middleware: ['checker']
})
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
const content = ref<any[]>([])
const activeTab = ref<Tabs>('pending')

useSeoMeta({
  title: 'Sharhlarim'
})

const getComments = async (params: any = {}) => {
  try {
    isLoading.value = true
    if (activeTab.value === 'pending') {
      const { data } = await ReviewService.getPendingReviews()
      content.value = data
    } else {
      const { data } = await ReviewService.getMyReviews()
      content.value = data
    }
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}
getComments()

const openCommentModal = (card) => {
  modal.open()
}
watch(() => activeTab.value, (value, oldValue) => {
  if (value !== oldValue) getComments()
})
</script>

<template>
  <div class="p-4 md:p-6 rounded-3xl bg-secondary-50">
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-black text-xl font-semibold ">
        {{ $t('profile.comments') }}
      </h1>
      <UTabs
        v-model="activeTab"
        color="neutral"
        :content="false"
        :items="tabs"
        :ui="{ trigger: 'min-w-30', label: '', indicator: 'rounded-lg', list: 'rounded-xl bg-muted' }"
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
        v-else-if="true"
      >
        <div
          v-if="activeTab === 'pending'"
          class="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          <CommentCard
            v-for="card in 4"
            :key="`comment-card-${card}`"
            @click="openCommentModal(card)"
          />
        </div>
        <div
          v-else
          class="space-y-4"
        >
          <CommentRatedCard
            v-for="card in 4"
            :key="`comment-rated-card-${card}`"
          />
        </div>
      </div>
      <div v-else>
        <UEmpty
          variant="naked"
          icon="i-lucide-file"
          :title="$t('profile.no_reviews')"
          description="It looks like you haven't added any projects. Create one to get started."
        />
      </div>
    </div>
  </div>
</template>
