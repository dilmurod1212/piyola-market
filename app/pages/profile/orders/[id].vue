<script setup lang="ts">
import { OrderService } from '~/services/order.api'
import type { IOrderDetail } from '~/types/order.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const localePath = useLocalePath()
const { t } = useI18n()

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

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

const route = useRoute()
const order = ref<IOrderDetail | null>(null)
const loading = ref(false)

watch(() => isSmaller.value, (value) => {
  if (!value)navigateTo(localePath('/profile/comments'))
})

async function fetchOrder() {
  loading.value = true
  try {
    const res = await OrderService.getMyOrder(String(route.params.id))
    order.value = res
    await processOrder(res)
  } catch (error) {
    console.error(error)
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
      console.error('Update contract error', e)
    }
  }

  // WEB_VIEW
  if (data.uzum_contract_confirm_client_url && !data.uzum_contract_confirm_client) {
    window.location.href = data.uzum_contract_confirm_client_url
  }
}

onMounted(() => {
  fetchOrder()
})
</script>

<template>
  <div>
    <div v-if="loading">
      Loading...
    </div>
    <div v-else-if="order">
      <pre>{{ order }}</pre>
      <h1>Order #{{ order.id }}</h1>
      <!--      <pre>{{ order }}</pre> -->
    </div>
  </div>
</template>
