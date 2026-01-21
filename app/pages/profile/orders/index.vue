<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import type { IOrderCreateResponse } from '~/types/order.types'
import { OrderService } from '~/services/order.api'

const { t } = useI18n()
definePageMeta({
  middleware: ['checker']
})

const activeTab = ref<string>('active')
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

const isLoading = ref<boolean>(false)
const orders = ref<IOrderCreateResponse[]>([])

useSeoMeta({
  title: t('profile.my_orders')

})

const getOrders = async (params: any = {}) => {
  try {
    isLoading.value = true
    const { data } = await OrderService.getOrders(params)
    orders.value = data
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}
getOrders()

watch(() => activeTab.value, (value, oldValue) => {
  if (value !== oldValue) {
    if (value === 'finished') getOrders({ is_final: true })
    else getOrders()
  }
})
</script>

<template>
  <div>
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
        v-if="isLoading"
        class="space-y-4"
      >
        <OrdersCardSkeleton
          v-for="item in 4"
          :key="`order-card-skeleton-${item}`"
        />
      </div>
      <div
        v-else-if="orders.length && !isLoading"
        class="space-y-4"
      >
        <OrdersCard
          v-for="order in orders"
          v-bind="{ order }"
          :key="`order-card-${order.id}`"
        />
      </div>
      <div v-else>
        <UEmpty
          variant="naked"
          icon="i-lucide-file"
          :title="t('profile.no_orders')"
          description="It looks like you haven't added any projects. Create one to get started."
        />
      </div>
    </div>
  </div>
</template>
