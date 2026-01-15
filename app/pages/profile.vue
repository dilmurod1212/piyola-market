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
const navigations = ref([
  {
    label: 'Buyurtmalarim',
    icon: 'i-lucide-book-open',
    to: '/profile/orders'
  },
  {
    label: 'Buyurtmalarim',
    icon: 'i-lucide-database',
    to: '/profile/comments'
  },
  {
    label: 'Ma’lumotlarim',
    icon: 'i-lucide-box',
    to: '/profile/info'
  },
  {
    label: 'Hisobdan chiqish',
    icon: 'i-lucide-circle-help',
    disabled: true
  }
])
</script>

<template>
  <UContainer class="bg-[#F6F6F9] min-h-screen">
    <div class="py-5">
      <Breadcrumbs
        v-bind="{ items }"
      />
    </div>
    <div class="flex gap-5">
      <div class="p-6 rounded-3xl bg-white dark:bg-neutral-800 w-[400px] h-fit sticky top-5">
        <UUser
          class="mb-4"
          name="Saidalixon Sobirov"
          size="xl"
          :ui="{ name: 'text-xl font-bold' }"
          :avatar="{
            icon: 'i-lucide-user'
          }"
        />
        <UNavigationMenu
          :items="navigations"
          orientation="vertical"
          :ui="{
            link: 'text-base px-4 py-3 gap-4 rounded-xl overflow-hidden'
          }"
        />
      </div>
      <div class="p-6 rounded-3xl bg-white dark:bg-neutral-800 w-full min-h-[600px]">
        <NuxtPage />
      </div>
    </div>
  </UContainer>
</template>

<style scoped>

</style>
