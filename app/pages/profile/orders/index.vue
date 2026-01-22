<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import type { IOrderCreateResponse } from '~/types/order.types'
import { OrderService } from '~/services/order.api'
import { useIntersectionObserver } from '@vueuse/core'

const { t } = useI18n()
definePageMeta({
  middleware: ['checker']
})

const activeTab = ref<string>('active')
const loadMoreTarget = ref<HTMLElement | null>(null)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)

const isLoading = ref<boolean>(false)
const orders = ref<IOrderCreateResponse[]>([])

const tabs = ref<TabsItem[]>([
  {
    label: t('profile.active'),
    value: 'active'
  },
  {
    label: t('profile.finished'),
    value: 'finished'
  }
])

useSeoMeta({
  title: t('profile.my_orders')

})

const getOrders = async ({ params, isLoadMore }: { params?: any, isLoadMore?: boolean } = { params: {}, isLoadMore: false }) => {
  try {
    const param = {
      ...params,
      page: page.value,
      limit: 10
    }
    isLoading.value = true
    const { data, total: totalItems, last_page } = await OrderService.getOrders(param)
    if (isLoadMore) {
      orders.value = [...orders.value, ...data]
    } else {
      orders.value = data
    }

    total.value = totalItems
    lastPage.value = last_page
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}
getOrders()

watch(() => activeTab.value, (value, oldValue) => {
  if (value !== oldValue) {
    page.value = 1
    orders.value = []
    if (value === 'finished') getOrders({ params: { is_final: true } })
    else getOrders()
  }
})

useIntersectionObserver(
  loadMoreTarget,
  (entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting && !isLoading.value && page.value < lastPage.value) {
      page.value++
      getOrders({ isLoadMore: true })
    }
  },
  { threshold: 0.1 }
)
</script>

<template>
  <div class="">
    <div class="p-4 md:p-6 rounded-3xl bg-secondary-50">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-black text-xl font-semibold ">
          {{ t('profile.orders') }}
        </h2>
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
          class="space-y-4"
        >
          <OrdersCard
            v-for="order in orders"
            v-bind="{ order }"
            :key="`order-card-${order.id}`"
          />
          <template v-if="isLoading">
            <OrdersCardSkeleton
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
            />
          </template>
        </div>
        <div v-if="!orders.length && !isLoading">
          <UEmpty
            variant="naked"
            icon="i-lucide-file"
            :title="t('profile.no_orders')"
            description="It looks like you haven't added any projects. Create one to get started."
          />
        </div>
      </div>
    </div>
    <div
      ref="loadMoreTarget"
      class="h-10 mt-8"
    />
  </div>
</template>
