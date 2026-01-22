<script setup lang="ts">
import { NuxtLink } from '#components'
import { useAuthStore } from '~/stores/auth'
import GlobalSearch from '~/components/Common/GlobalSearch.vue'
import 'dayjs/locale/ru'
import 'dayjs/locale/en'
import '~/utils/dayjs/uz'

const dayjs = useDayjs()
const { locale, locales, setLocale, t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()

const isSearchOpen = ref(false)
const isOpenSearch = ref(false)

const leftMenu = computed(() => [
  { label: t('header.home'), to: '/' },
  { label: t('header.about'), to: '/about' },
  { label: t('header.contact'), to: '/contact' }
])

const rightActions = computed(() => [
  { label: t('header.search'), icon: 'icon-search', click: () => { isSearchOpen.value = true } },
  { label: t('header.orders'), icon: 'icon-order', to: '/cart' },
  { label: t('header.favorites'), icon: 'icon-heart', to: '/favorites' }
])

const currentLocaleName = computed(() => {
  return locales.value.find(l => l.code === locale.value)?.code.toUpperCase() || 'EN'
})

const switchLocale = async (code: 'uz' | 'ru' | 'en') => {
  await setLocale(code)
  dayjs.locale(code)
}

const handleProfileClick = () => {
  if (!authStore.user) {
    authStore.openModal()
  }
}
</script>

<template>
  <header class="py-4 bg-white dark:bg-neutral-900 sticky top-0 z-50">
    <UContainer class="relative flex items-center justify-between w-full">
      <!-- Left side: Navigation -->
      <nav class="hidden lg:flex items-center gap-[30px]">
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
      <div class="max-lg:hidden md:absolute md:left-1/2 md:top-1/2 md:transform md:-translate-x-1/2 md:-translate-y-1/2">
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
          :is="item.to ? NuxtLink : 'button'"
          v-for="item in rightActions"
          :key="item.label"
          :to="item.to ? localePath(item.to) : undefined"
          class="md:flex hidden flex-col items-center gap-1 min-w-[60px] group transition-colors cursor-pointer"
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
          class="md:flex hidden"
          :items="[locales.map(l => ({ label: l.code.toUpperCase(), onSelect: () => switchLocale(l.code), type: 'checkbox' as const, checked: l.code === locale }))]"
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
        <NuxtLinkLocale
          v-if="authStore.user"
          :to="localePath('/profile')"
          class="flex flex-col items-center gap-1 min-w-[60px] group transition-colors cursor-pointer"
        >
          <i
            class="icon-profile text-lg text-neutral-600 dark:text-neutral-400 group-hover:text-green-500"
          />
          <span class="font-['Onest'] font-normal text-[12px] leading-[16px] text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-center">
            {{ $t('header.profile') }}
          </span>
        </NuxtLinkLocale>

        <button
          v-else
          class="flex flex-col items-center gap-1 min-w-[60px] group cursor-pointer"
          @click="handleProfileClick"
        >
          <i
            class="icon-profile text-lg text-neutral-600 dark:text-neutral-400 group-hover:text-green-500"
          />
          <span class="font-['Onest'] font-normal text-[12px] leading-[16px] text-neutral-600 dark:text-neutral-400 group-hover:text-green-500 text-center">
            {{ $t('header.login') }}
          </span>
        </button>
      </div>

      <!--      responsive header -->
      <!--      <div -->
      <!--        class="w-full max-lg:hidden" -->
      <!--        :class="{ 'fixed inset-0 w-full h-screen p-4 bg-white transition-all duration-300': isOpenSearch }" -->
      <!--      > -->
      <!--        <div class="flex items-center gap-4"> -->
      <!--          <UInput -->
      <!--            size="xl" -->
      <!--            placeholder="Tima’da izlash" -->
      <!--            variant="none" -->
      <!--            class="lg:hidden w-full flex-1 transition-all" -->
      <!--            icon="i-lucide-search" -->
      <!--            :ui="{ -->
      <!--              base: 'rounded-[20px] h-[46px] bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' -->
      <!--            }" -->
      <!--            @focus="isOpenSearch = true" -->
      <!--          /> -->
      <!--          <UButton -->
      <!--            v-if="isOpenSearch" -->
      <!--            icon="i-lucide-x" -->
      <!--            size="xl" -->
      <!--            variant="ghost" -->
      <!--            class="lg:hidden rounded-full" -->
      <!--            @click="isOpenSearch = false" -->
      <!--          /> -->
      <!--        </div> -->
      <!--      </div> -->
    </UContainer>
  </header>

  <GlobalSearch v-model="isSearchOpen" />
</template>

<style scoped>
/* Specific Onest font imports/vars can go here if needed, but we have it globally in main.css */
</style>
