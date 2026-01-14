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
  <UContainer class="bg-[#F6F6F9]">
    <div class="py-5">
      <Breadcrumbs
        v-bind="{ items }"
      />
    </div>
    <div class="flex gap-5">
      <div class="p-6 rounded-3xl bg-secondary-50 w-[400px]">
        <UUser
          class="mb-4"
          name="Saidalixon Sobirov"
          size="xl"
          :ui="{ name: 'text-xl font-bold' }"
          :avatar="{
            icon: 'i-lucide-image'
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
      <div class="p-6 rounded-3xl bg-secondary-50 w-full">
        <!--        <NuxtPage :page-key="route => route.fullPath" /> -->
        <div class="flex justify-between items-center mb-4">
          <h1 class="text-black text-xl font-semibold">
            Buyurtmalaringiz
          </h1>
          <UTabs
            color="neutral"
            :content="false"
            :items="tabs "
            :ui="{ trigger: 'min-w-30' }"
          />
        </div>
        <div>
          <UCollapsible class="flex flex-col rounded-xl overflow-hidden w-full">
            <div class="p-4 bg-[#F6F6F9] flex justify-between items-center group">
              <div class="space-y-0.5">
                <h4 class="leading-6 text-black">
                  Buyurtma №123456
                  <span class="text-sm font-normal text-black/40">26 окт. 2024 г. 13:12</span>
                </h4>
                <UBadge
                  variant="outline"
                  class="rounded-full"
                >
                  Yetkazilmoqda
                </UBadge>
              </div>
              <div class="space-y-0.5">
                <p class="leading-5 text-[#8F8FA1] text-sm font-normal m-0">
                  Buyurtma narxi
                </p>
                <h4 class="leading-6 text-black">
                  159 980 so’m
                </h4>
              </div>
              <div class="flex justify-center items-center">
                <UButton
                  color="neutral"
                  variant="link"
                  trailing-icon="i-lucide-chevron-down"
                  :ui="{
                    trailingIcon:
                      'group-data-[state=open]:rotate-180 transition-transform duration-200 text-black text-2xl'
                  }"
                />
              </div>
            </div>

            <template #content>
              <div class="h-48 bg-[#F6F6F9] p-4" />
            </template>
          </UCollapsible>
        </div>
      </div>
    </div>
  </UContainer>
</template>

<style scoped>

</style>
