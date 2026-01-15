<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const { locale, locales } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()

const leftMenu = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' }
]

const rightActions = [
  { label: 'Search', icon: 'icon-search', click: () => console.log('Search') },
  { label: 'Orders', icon: 'icon-order', to: '/orders', click: () => console.log('orders') },
  { label: 'Favourites', icon: 'icon-heart', to: '/favourites' }
]

const currentLocaleName = computed(() => {
  return locales.value.find(l => l.code === locale.value)?.code.toUpperCase() || 'EN'
})

const switchLocale = (code: 'uz' | 'ru' | 'en') => {
  locale.value = code
}

const handleProfileClick = () => {
  if (!authStore.user) {
    authStore.openModal()
  }
}

const profileItems = computed(() => [
  [
    { label: 'Profile', icon: 'i-lucide-user', to: localePath('/profile') },
    { label: 'Settings', icon: 'i-lucide-settings' },
    { label: 'Logout', icon: 'i-lucide-log-out', click: () => authStore.logout() }
  ]
])
</script>

<template>
  <header class="py-4 bg-white dark:bg-neutral-900 sticky top-0 z-50">
    <UContainer class="relative flex items-center justify-between">
      <!-- Left side: Navigation -->
      <nav class="flex items-center gap-[30px]">
        <NuxtLinkLocale
          v-for="item in leftMenu"
          :key="item.label"
          :to="item.to"
          class="font-medium text-base leading-6 text-neutral-900 dark:text-white hover:text-green-500 transition-colors"
        >
          {{ item.label }}
        </NuxtLinkLocale>
      </nav>

      <!-- Center: Logo -->
      <div class="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <NuxtLinkLocale to="/">
          <img
            src="/logo/logo.svg"
            alt="Tima Kids Logo"
            class="h-7 w-auto"
          >
        </NuxtLinkLocale>
      </div>

      <!-- Right side: Actions -->
      <div class="flex items-center gap-[16px]">
        <!-- Search, Orders, Favourites -->
        <component
          :is="item.to ? 'NuxtLinkLocale' : 'button'"
          v-for="item in rightActions"
          :key="item.label"
          :to="item.to ? localePath(item.to) : undefined"
          class="flex flex-col items-center gap-1 min-w-[60px] group transition-colors cursor-pointer"
          @click="item.click"
        >
          <i
            :class="item.icon"
            class="text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-lg"
          />
          <span class="font-['Onest'] font-normal text-[12px] leading-[16px] text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-center">
            {{ item.label }}
          </span>
        </component>

        <!-- Language Switcher Dropdown -->
        <UDropdownMenu
          :items="[locales.map(l => ({ label: l.code.toUpperCase(), click: () => switchLocale(l.code) }))]"
          :popper="{ placement: 'bottom-end' }"
        >
          <button class="flex flex-col items-center gap-1 min-w-[60px] group">
            <i
              class="icon-globe text-lg text-neutral-600 dark:text-neutral-400 group-hover:text-green-500"
            />
            <span class="font-['Onest'] font-normal text-[12px] leading-[16px] text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-center">
              {{ currentLocaleName }}
            </span>
          </button>
        </UDropdownMenu>

        <!-- Profile / Login -->
        <UDropdownMenu
          v-if="authStore.user"
          :items="profileItems"
          :popper="{ placement: 'bottom-end' }"
        >
          <NuxtLinkLocale
            :to="localePath('/profile')"
            class="flex flex-col items-center gap-1 min-w-[60px] group transition-colors cursor-pointer"
          >
            <i
              class="icon-profile text-lg text-neutral-600 dark:text-neutral-400 group-hover:text-green-500"
            />
            <span class="font-['Onest'] font-normal text-[12px] leading-[16px] text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-center">
              Profile
            </span>
          </NuxtLinkLocale>
        </UDropdownMenu>

        <button
          v-else
          class="flex flex-col items-center gap-1 min-w-[60px] group cursor-pointer"
          @click="handleProfileClick"
        >
          <i
            class="icon-profile text-lg text-neutral-600 dark:text-neutral-400 group-hover:text-green-500"
          />
          <span class="font-['Onest'] font-normal text-[12px] leading-[16px] text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-center">
            Login
          </span>
        </button>
      </div>
    </UContainer>
  </header>
</template>

<style scoped>
/* Specific Onest font imports/vars can go here if needed, but we have it globally in main.css */
</style>
