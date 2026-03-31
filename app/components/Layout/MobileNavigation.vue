<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const cartStore = useCartStore()

const navItems = computed(() => ([
  {
    key: 'home',
    label: t('header.home'),
    icon: 'i-heroicons-solid-home',
    to: '/'
  },
  {
    key: 'category',
    label: t('footer.catalogsTitle'),
    icon: 'i-heroicons-solid-rectangle-stack',
    to: '/category'
  },
  {
    key: 'basket',
    label: t('header.orders'),
    icon: 'i-heroicons-solid-shopping-bag',
    to: '/cart',
    count: cartStore.count
  },
  {
    key: 'profile',
    label: t('header.profile'),
    icon: 'i-heroicons-solid-user',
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
  <UContainer class="fixed bottom-4 left-0 right-0 z-40   pb-safe max-h-15">
    <AppGlassCard
      rounded
      class="flex items-center justify-between p-1! bg-white/70 backdrop-blur-sm"
    >
      <NuxtLinkLocale
        v-for="item in navItems"
        :key="item.key"
        :to="item.to && localePath(item.to)"
        class="relative flex flex-col items-center justify-center p-1.5 flex-1 h-full transition-colors"
        :class="[
          isActive(item)
            ? 'bg-[#EDEDED] rounded-full text-primary font-semibold'
            : 'text-gray font-medium'
        ]"
      >
        <div class="relative inline-flex">
          <!-- Icon -->
          <UIcon
            :name="item.icon"
            class="h-5 w-5"
            :class="[isActive(item) && 'text-[#4C8CE4]']"
          />
          <span
            v-if="item?.count"
            class="absolute right-0 top-0 translate-x-1/2 -translate-y-1/2 border border-white text-[10px] flex-center text-white inline-block w-4 h-4   bg-red-500  rounded-full"
          >
            {{ item.count }}
          </span>
        </div>

        <!-- Label -->
        <span class="text-xs font-medium text-center">
          {{ item.label }}
        </span>
      </NuxtLinkLocale>
    </AppGlassCard>
  </UContainer>
</template>

<style scoped>
/* iOS safe area padding */
.pb-safe {
  padding-bottom: env(safe-area-inset-bottom, 0);
}
</style>
