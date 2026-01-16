<script setup lang="ts">
import { OrderService } from '~/services/order.api'
import type { IOrderDetail } from '~/types/order.types'

const route = useRoute()
const order = ref<IOrderDetail | null>(null)
const loading = ref(false)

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
  // CREATE_CONTRACT
  // if (data.has_limit && data.is_enough_limit && data.payment_provider_id === 1 && !data.uzum_contract_number) {
  //   try {
  //     await OrderService.createContract({
  //       order_id: data.id,
  //       callback: window.location.href
  //     })
  //     const res = await OrderService.getMyOrder(String(route.params.id))
  //     order.value = res
  //     data = res
  //   } catch (e) {
  //     console.error('Create contract error', e)
  //     return
  //   }
  // }

  // CHECK_CONTRACT
  if (!data.uzum_contract_confirm_client) {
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
      <h1>Order #{{ order.id }}</h1>
      <!--      <pre>{{ order }}</pre> -->
    </div>
  </div>
</template>
