<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import type { IOrderCreateResponse } from '~/types/order.types'
import { OrderService } from '~/services/order.api'
import { useIntersectionObserver } from '@vueuse/core'
import { ProfileIconOrder } from '#components'
import { useDevice } from '#imports'

type Tabs = TabsItem | 'active' | 'finished'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { isMobile } = useDevice()

const activeTab = ref<Tabs>(route.query?.status as Tabs || 'active')
const loadMoreTarget = ref<HTMLElement | null>(null)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
// const isMobile = computed(() => width.value < 768)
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
      getOrders({ params: isMobile.value ? { is_final: true } : undefined })
    } else {
      router.replace({ query: { status: undefined } })
      getOrders({ params: isMobile.value ? { is_final: false } : undefined })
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
      <MobilePageHeader
        :title="t('profile.orders')"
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
          class="space-y-2"
        >
          <MobileOrderCard
            v-for="order in orders"
            v-bind="{ order, tab: activeTab }"
            :key="`order-card-${order.id}`"
          />
          <template v-if="isLoading">
            <div
              v-for="item in 4"
              :key="`order-card-skeleton-${item}`"
            >
              <OrdersCardSkeleton class="h-52!" />
            </div>
          </template>
        </UContainer>
        <UContainer
          v-if="!orders.length && !isLoading"
        >
          <div class=" bg-white rounded-2xl py-14 flex justify-center">
            <UEmpty
              variant="naked"
              :icon="ProfileIconOrder"
              :title="t('profile.no_orders')"
              size="xl"
            />
          </div>
        </UContainer>
      </div>
    </template>
    <template v-else>
      <div class="">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-primary text-xl font-semibold ">
            {{ t('profile.orders') }}
          </h2>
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
              <USkeleton
                v-for="item in 4"
                :key="`order-card-skeleton-${item}`"
                class="h-50 w-full rounded-2xl"
              />
            </template>
          </div>
          <UContainer
            v-if="!orders.length && !isLoading"
            class="bg-white rounded-2xl py-14 flex justify-center"
          >
            <UEmpty
              variant="naked"
              :icon="ProfileIconOrder"
              :title="t('profile.no_orders')"
              size="xl"
            />
          </UContainer>
        </div>
      </div>
    </template>
    <div
      ref="loadMoreTarget"
      class="h-4 md:h-8"
    />
  </div>
</template>
