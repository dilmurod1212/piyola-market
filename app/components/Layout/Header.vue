<script setup lang="ts">
import { NuxtLink } from '#components'
import { useAuthStore } from '~/stores/auth'
import GlobalSearch from '~/components/Common/GlobalSearch.vue'
import 'dayjs/locale/ru'
import 'dayjs/locale/en'
import '~/utils/dayjs/uz'
import { useWindowScroll } from '@vueuse/core'

const { y } = useWindowScroll()
const dayjs = useDayjs()
const { locale, locales, setLocale, t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()

const isSearchOpen = ref(false)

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
  <header
    v-bind="$attrs"
    class="py-4 bg-white max-md:rounded-b-2xl sticky top-0 z-50 transition-all duration-300"
    :class="{ 'shadow-lg': y>50 }"
  >
    <UContainer class="relative w-full bg-transparent">
      <!-- Left side: Navigation -->
      <div class="hidden md:flex items-center justify-between">
        <nav class="hidden md:flex items-center gap-5 md:gap-7">
          <NuxtLinkLocale
            v-for="item in leftMenu"
            :key="item.label"
            :to="item.to"
            class="relative font-medium text-base leading-6 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black after:transition-all after:duration-300 hover:after:w-full"
          >
            {{ item.label }}
          </NuxtLinkLocale>
        </nav>

        <!-- Center: Logo -->
        <div class="max-md:hidden md:absolute md:left-1/2 md:top-1/2 md:transform md:-translate-x-1/2 md:-translate-y-1/2">
          <NuxtLinkLocale to="/">
            <img
              src="/logo/logo.png"
              alt="Tima Kids Logo"
              class="h-7 w-auto"
            >
          </NuxtLinkLocale>
        </div>

        <!-- Right side: Actions -->
        <div class="flex items-center gap-2 lg:gap-4">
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
            <button class="flex flex-col items-center gap-1 min-w-8 lg:min-w-[60px] group">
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
            :to="localePath('/profile/orders')"
            class="flex flex-col items-center gap-1 min-w-8 lg:min-w-[60px] group transition-colors cursor-pointer"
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
      </div>

      <!--      responsive header -->
      <div class="md:hidden">
        <MobileSearch />
      </div>
    </UContainer>
  </header>

  <GlobalSearch v-model="isSearchOpen" />
</template>
