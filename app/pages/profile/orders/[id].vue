<script setup lang="ts">
import { OrderService } from '~/services/order.api'
import type { IOrderCreateResponse, IOrderDetail } from '~/types/order.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { IconMicrophone } from '#components'

const localePath = useLocalePath()
const { t } = useI18n()
const route = useRoute()

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')
const authStore = useAuthStore()
const { user } = storeToRefs(authStore)

const order = ref<IOrderCreateResponse | null>(null)
const loading = ref(false)
const orderCount = computed(() => order.value?.items.length || 0)
const isFinished = computed(() => route.query?.status === 'finished')

const userInfo = computed(() => ([
  {
    icon: 'i-heroicons-solid-map-pin',
    label: order.value?.address ?? t('profile.not_provided')
  },
  {
    icon: 'i-heroicons-solid-phone',
    label: user.value?.phone ? formatPhone(user.value.phone) : '' ?? t('profile.not_provided')
  },
  {
    icon: 'i-heroicons-solid-user',
    label: order.value?.full_name ?? t('profile.not_provided')
  }
]))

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

const paymentTypes = computed(() => ({
  online_payment: t('checkout.online_payment'),
  installment: t('checkout.installment')
}))

watch(() => isSmaller.value, (value) => {
  if (!value)navigateTo(localePath('/profile/orders'))
})

onMounted(() => {
  fetchOrder()
})

async function fetchOrder() {
  loading.value = true
  try {
    const res = await OrderService.getMyOrder(String(route.params.id))
    order.value = res
    await processOrder(res)
  } finally {
    loading.value = false
  }
}

async function processOrder(data: IOrderDetail) {
  // CHECK_CONTRACT
  if (!data.uzum_contract_confirm_client && data.uzum_contract_number) {
    try {
      const contract = await OrderService.updateContract({ order_id: data.id })
      console.log('contract: ', contract)
      const res = await OrderService.getMyOrder(String(route.params.id))
      order.value = res
      data = res
    } catch (e) {
    }
  }

  // WEB_VIEW
  if (data.uzum_contract_confirm_client_url && !data.uzum_contract_confirm_client) {
    window.location.href = data.uzum_contract_confirm_client_url
  }
}
const handleReorder = () => {
  const { saveCheckoutPayload, clearCheckoutPayload } = useCheckout()
  clearCheckoutPayload()
  saveCheckoutPayload({
    items: order.value.items,
    installment: {
      active: false,
      duration: null
    }
  })
  navigateTo(localePath('/checkout'))
}
</script>

<template>
  <div
    class="min-h-dvh w-full md:hidden"
    :class="{ 'pb-20': isFinished }"
  >
    <MobilePageHeader
      :title="`№${order?.id ?? ''} ${t('common.order')}`"
      :left-btn-url="{ path: localePath('/profile/orders'), query: { status: isFinished ? 'finished' : undefined } }"
    />
    <UContainer>
      <UContainer class="bg-white rounded-[20px] py-4 sm:py-6">
        <h2 class="text-xl font-bold">
          {{ t('order.orderContent') }} {{ orderCount ? `(${orderCount})` : '' }}
        </h2>
        <div v-if="orderCount">
          <MobileOrderDetailCard
            v-for="item in order?.items"
            :key="`order-item-${item.id}`"
            :is-finished="isFinished"
            :item="item"
            class="py-3 last:pb-0 not-last:border-b border-muted"
          />
        </div>
        <template v-if="loading">
          <div
            v-for="item in 2"
            :key="`order-item-skeleton-${item}`"
            class="py-3 not-last:border-b border-muted"
          >
            <USkeleton
              class="w-full h-28 rounded-[20px]"
            />
          </div>
        </template>
      </UContainer>
      <UContainer class="bg-white rounded-[20px] py-4 sm:py-6 my-2">
        <h2 class="text-xl font-bold">
          {{ t('common.receiver_information') }}
        </h2>
        <div
          v-if="loading"
          class="space-y-3 mt-3"
        >
          <div
            v-for="item in 4"
            :key="`info-skeleton-${item}`"
            class="flex-y-center gap-2"
          >
            <USkeleton class="w-4 h-4" />
            <USkeleton class="w-2/3 h-4" />
          </div>
        </div>
        <div
          v-else
          class="mt-3 flex flex-col gap-2"
        >
          <div
            v-for="info in userInfo"
            :key="info.label"
            class="w-full flex items-center gap-2"
          >
            <div
              class="flex-center"
            >
              <UIcon
                :name="info.icon"
                class="w-5 h-5 text-gray shrink-0"
              />
            </div>

            <p class="text-base font-normal leading-relaxed">
              {{ info.label }}
            </p>
          </div>
        </div>
      </UContainer>
      <UContainer class="bg-white rounded-[20px] py-4 sm:py-6 mb-2">
        <h2 class="text-xl font-bold">
          {{ t('common.payment_information') }}
        </h2>
        <div
          v-if="loading"
          class="space-y-3 mt-3"
        >
          <div
            v-for="item in 2"
            :key="`info-skeleton-${item}`"
            class="space-y-3"
          >
            <div
              class="flex-center-between gap-2"
            >
              <USkeleton class="w-3/6 h-4" />
              <USkeleton class="w-2/6 h-4" />
            </div>
            <div
              class="flex-center-between gap-2"
            >
              <USkeleton class="w-2/6 h-4" />
              <USkeleton class="w-3/6 h-4" />
            </div>
          </div>
        </div>
        <div
          v-else
          class="mt-3 flex flex-col gap-2"
        >
          <div
            class="flex-center-between gap-2"
          >
            <span class="text-gray font-normal">{{ t('checkout.payment_method') }}:</span>

            <p class="text-base font-normal leading-relaxed">
              {{ Object.hasOwn(paymentTypes, order?.payment_type) ? paymentTypes[order.payment_type] : order?.payment_type }}
            </p>
          </div>
          <div
            class="flex-center-between gap-2"
          >
            <span class="text-gray font-normal">{{ t('checkout.order_price') }}:</span>

            <p class="text-base font-normal leading-relaxed">
              {{ formatAmount(order?.total_amount || 0) }} {{ t('common.sum') }}
            </p>
          </div>
          <div
            class="flex-center-between gap-2"
          >
            <span class="text-gray font-normal">{{ t('checkout.delivery_price') }}:</span>

            <p class="text-base font-normal leading-relaxed">
              {{ order?.delivery_price && order?.delivery_price.split('')[0] === '0' ? $t('common.free') : order?.delivery_price }}
            </p>
          </div>
          <div
            class="flex-center-between gap-2"
          >
            <span class="text-gray font-normal">{{ t('common.total_amount') }}:</span>

            <p class="text-base font-normal leading-relaxed">
              {{ formatAmount(order?.total_amount || 0) }} {{ t('common.sum') }}
            </p>
          </div>
        </div>
      </UContainer>
      <UContainer
        v-if="!isFinished"
        class="bg-white rounded-[20px] py-4 sm:py-6 mb-2"
      >
        <p class="font-medium">
          {{ t('checkout.order_issue_help') }}
        </p>
        <AppButton
          :label="t('checkout.support')"
          :icon="IconMicrophone"
          color="gray"
          class="mt-3"
          block
        />
      </UContainer>
      <UContainer
        v-else
        class="fixed bottom-0 left-0 z-40 p-4 flex gap-4 rounded-t-2xl bg-white shadow-[0_-6px_18px_rgba(0,0,0,0.1)]"
      >
        <!--      <AppButton -->
        <!--        :label="t('common.leave_review')" -->
        <!--        :to="`/profile/comments/${order?.id}`" -->
        <!--        color="gray" -->
        <!--        block -->
        <!--      /> -->
        <AppButton
          :label="t('common.reorder')"
          block
          @click="handleReorder"
        />
      </UContainer>
    </UContainer>
  </div>
</template>
