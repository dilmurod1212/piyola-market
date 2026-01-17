<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'

definePageMeta({
  middleware: ['checker']
})
const tabs = ref<TabsItem[]>([
  {
    label: 'Faol'
  },
  {
    label: 'Tugallangan'
  }
])

const isLoading = ref<boolean>(false)
const content = ref<any[]>([])

useSeoMeta({
  title: 'Buyurtmalarim'

})

const getOrders = async () => {
  try {
    isLoading.value = true
    const { data } = await useApi<any[]>('/v1/_c/orders')
    content.value = data
  } catch (e) {
    console.log(e)
  } finally {
    isLoading.value = false
  }
}
getOrders()
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-black text-xl font-semibold ">
        Buyurtmalaringiz
      </h1>
      <UTabs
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
        v-else-if="content.length && !isLoading"
        class="space-y-4"
      >
        <OrdersCard
          v-for="card in 4"
          :key="`order-card-${card}`"
        />
      </div>
      <div v-else>
        <UEmpty
          variant="naked"
          icon="i-lucide-file"
          title="Buyurtmalar mavjud emas"
          description="It looks like you haven't added any projects. Create one to get started."
        />
      </div>
    </div>
  </div>
</template>
