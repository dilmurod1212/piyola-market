<script setup lang="ts">
const navigations = ref([
  {
    label: 'Buyurtmalarim',
    icon: 'i-lucide-book-open',
    to: '/profile/orders'
  },
  {
    label: 'Sharhlarim',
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
  <div class="p-6 h-fit rounded-3xl bg-secondary-50 w-[400px] lg:flex-shrink-0">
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
</template>
