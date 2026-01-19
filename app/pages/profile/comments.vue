<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import CommentModal from '~/components/Comment/CommentModal.vue'

const overlay = useOverlay()

const modal = overlay.create(CommentModal)

definePageMeta({
  middleware: ['checker']
})
const tabs = ref<TabsItem[]>([
  {
    label: 'Baholash kutilmoqda',
    value: 'pending'
  },
  {
    label: 'Baholangan',
    value: 'rated'
  }
])

const isLoading = ref<boolean>(false)
const content = ref<any[]>([])
const activeTab = ref<'pending' | 'rated'>('pending')

useSeoMeta({
  title: 'Sharhlarim'
})

const getComments = async () => {
  try {
    isLoading.value = true
    const { data } = await useApi<any[]>('v1/_c/products/22/reviews')
    content.value = data
  } catch (e) {
    console.log(e)
  } finally {
    isLoading.value = false
  }
}
getComments()

const openCommentModal = (card) => {
  console.log(card)
  modal.open()
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-black text-xl font-semibold ">
        Sharhlarim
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
        v-if="false"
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
          class="space=y-4"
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
          title="Sharhlar mavjud emas"
          description="It looks like you haven't added any projects. Create one to get started."
        />
      </div>
    </div>
  </div>
</template>
