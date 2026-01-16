<script setup lang="ts">
import { ProfileIconComment, ProfileIconOrder, ProfileIconProfileCard, ProfileIconLogout } from '#components'

const navigations = ref([
  {
    label: 'Buyurtmalarim',
    icon: ProfileIconOrder,
    to: '/profile/orders'
  },
  {
    label: 'Sharhlarim',
    icon: ProfileIconComment,
    to: '/profile/comments'
  },
  {
    label: 'Ma’lumotlarim',
    icon: ProfileIconProfileCard,
    to: '/profile/info'
  },
  {
    label: 'Hisobdan chiqish',
    icon: ProfileIconLogout,
    disabled: true
  }
])
</script>

<template>
  <div class="p-4 md:p-6 h-fit rounded-3xl bg-secondary-50 w-[400px] lg:flex-shrink-0">
    <UUser
      class="mb-4"
      name="Saidalixon Sobirov"
      size="xl"
      :avatar="{
        icon: 'i-lucide-user'
      }"
      :ui="{ name: 'text-xl font-bold' }"
    />
    <UNavigationMenu
      :items="navigations"
      orientation="vertical"
      :ui="{
        link: 'text-base px-4 py-3 gap-4 rounded-xl overflow-hidden'
      }"
    />
  </div>
</template>
