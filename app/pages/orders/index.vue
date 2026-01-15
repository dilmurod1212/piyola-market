<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import type { TabsItem } from '@nuxt/ui'

const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Orders' }
])
const tabs = ref<TabsItem[]>([
  {
    label: 'Faol'
  },
  {
    label: 'Tugallangan'
  }
])
</script>

<template>
  <div class="bg-[#F6F6F9] py-5">
    <UContainer>
      <div class="pb-5">
        <Breadcrumbs
          v-bind="{ items }"
        />
      </div>
      <div class="flex gap-5 ">
        <ProfileSidebar />
        <div class="p-6 rounded-3xl bg-secondary-50 w-full">
          <!--        <NuxtPage :page-key="route => route.fullPath" /> -->
          <div class="flex justify-between items-center mb-4">
            <h1 class="text-black text-xl font-semibold ">
              Buyurtmalaringiz
            </h1>
            <UTabs
              color="neutral"
              :content="false"
              :items="tabs"
              :ui="{ trigger: 'min-w-30', label: '', indicator: 'rounded-lg', list: 'rounded-xl bg-gray' }"
            />
          </div>
          <div class="space-y-4">
            <OrdersCard
              v-for="card in 4"
              :key="`order-card-${card}`"
            />
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>

<style scoped>

</style>
