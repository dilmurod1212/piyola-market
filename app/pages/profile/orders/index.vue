<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import type { IOrderCreateResponse } from '~/types/order.types'
import { OrderService } from '~/services/order.api'
import { useIntersectionObserver, useWindowSize } from '@vueuse/core'
import { ProfileIconOrder } from '#components'

type Tabs = TabsItem | 'active' | 'finished'

const localePath = useLocalePath()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { width } = useWindowSize({ initialWidth: 400 })

const activeTab = ref<Tabs>(route.query?.status as Tabs || 'active')
const loadMoreTarget = ref<HTMLElement | null>(null)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
const isMobile = computed(() => width.value < 768)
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
definePageMeta({
  middleware: ['checker'],
  layout: 'default',
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})

const getOrders = async ({ params, isLoadMore }: { params?: any, isLoadMore?: boolean } = { params: { is_final: false }, isLoadMore: false }) => {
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
  } finally {
    isLoading.value = false
  }
}

watch(() => activeTab.value, (value, oldValue) => {
  if (value !== oldValue) {
    page.value = 1
    orders.value = []
    if (value === 'finished') {
      router.replace({ query: { status: value } })
      getOrders({ params: { is_final: true } })
    } else {
      router.replace({ query: { status: undefined } })
      getOrders({ params: { is_final: false } })
    }
  }
}, { immediate: true })

useIntersectionObserver(
  loadMoreTarget,
  (entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting && !isLoading.value && page.value < lastPage.value) {
      page.value++
      getOrders({ isLoadMore: true, params: { is_final: activeTab.value !== 'active' } })
    }
  },
  { threshold: 0 }
)
</script>

<template>
  <div>
    <template v-if="isMobile">
      <MobilePageHeader :title="t('profile.orders') ">
        <template #left>
          <UButton
            icon="i-lucide-arrow-left"
            size="xl"
            class="rounded-full bg-muted"
            variant="ghost"
            :to="localePath('/profile')"
          />
        </template>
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
          class="space-y-2"
          :class="{ 'bg-white py-4 rounded-2xl': isLoading }"
        >
          <MobileOrderCard
            v-for="order in orders"
            v-bind="{ order, tab: activeTab }"
            :key="`order-card-${order.id}`"
          />
          <template v-if="isLoading">
            <UContainer
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
              class="bg-white"
            >
              <OrdersCardSkeleton class="h-52!" />
            </UContainer>
          </template>
        </div>
        <div
          v-if="!orders.length && !isLoading"
          class=" bg-white rounded-2xl py-14 flex justify-center"
        >
          <UEmpty
            variant="naked"
            :icon="ProfileIconOrder"
            :title="t('profile.no_orders')"
            size="xl"
          />
        </div>
      </div>
    </template>
    <template v-else>
      <div class="p-4 md:p-6 rounded-3xl bg-secondary-50">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-black text-xl font-semibold ">
            {{ t('profile.orders') }}
          </h2>
          <AppTabs
            v-model="activeTab"
            :content="false"
            :items="tabs"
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
              :icon="ProfileIconOrder"
              :title="t('profile.no_orders')"
              size="xl"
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
