<script setup lang="ts">
import { IconBasket, IconCategory, IconHome, IconProfile } from '#components'

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()

const navItems = computed(() => ([
  {
    key: 'home',
    label: t('header.home'),
    icon: IconHome,
    to: '/'
  },
  {
    key: 'category',
    label: t('search.categories'),
    icon: IconCategory,
    to: '/category'
  },
  {
    key: 'basket',
    label: t('header.orders'),
    icon: IconBasket,
    to: '/cart'
    // badge: 3 // optional: cart items count
  },
  {
    key: 'profile',
    label: t('header.profile'),
    icon: IconProfile,
    to: '/profile'
  }
]))

const isActive = (item: typeof navItems.value[0]) => {
  if (item.to === '/') {
    return route.path === '/' || route.path === localePath('/')
  }
  return route.path.startsWith(item.to) || route.path.startsWith(localePath(item.to))
}
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 z-40 bg-white  border-t border-neutral-200  pb-safe ">
    <div class="flex items-center justify-around h-16">
      <NuxtLinkLocale
        v-for="item in navItems"
        :key="item.key"
        :to="item.to && localePath(item.to)"
        class="relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors"
        :class="[
          isActive(item)
            ? 'text-primary-500'
            : 'text-neutral-500 dark:text-neutral-400 active:text-primary-500'
        ]"
      >
        <!-- Icon -->
        <component
          :is="item.icon"
          class="text-xl"
        />

        <!-- Label -->
        <span class="text-[10px] font-medium">
          {{ item.label }}
        </span>

        <!-- Active Indicator -->
        <span
          v-if="isActive(item)"
          class="absolute bottom-0 w-12 h-1 bg-primary-500 rounded-t-full"
        />
      </NuxtLinkLocale>
    </div>
  </nav>
</template>

<style scoped>
/* iOS safe area padding */
.pb-safe {
  padding-bottom: env(safe-area-inset-bottom, 0);
}
</style>
