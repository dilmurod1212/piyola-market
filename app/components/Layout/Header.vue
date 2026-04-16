<script setup lang="ts">
import { AppCategoriesDropdown, NuxtLink } from '#components'
import { useAuthStore } from '~/stores/auth'
import GlobalSearch from '~/components/Common/GlobalSearch.vue'
import 'dayjs/locale/ru'
import 'dayjs/locale/en'
import '~/utils/dayjs/uz'
import { useWindowScroll } from '@vueuse/core'

const { y } = useWindowScroll()
const dayjs = useDayjs()
const { locale, setLocale, t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()
const commonStore = useCommonStore()
const cartStore = useCartStore()

const isSearchOpen = ref(false)
const categoriesOpen = ref(false)

const languages = ref({
  uz: {
    label: 'O’zbekcha',
    value: 'uz'
  },
  ru: {
    label: 'Русский',
    value: 'ru'
  },
  en: {
    label: 'English',
    value: 'en'
  }
})
// { label: t('header.search'), icon: 'icon-search', click: () => { isSearchOpen.value = true } },
const rightActions = computed(() => [
  { label: t('header.orders'), icon: 'icon-order', to: '/cart', count: cartStore.count },
  { label: t('header.favorites'), icon: 'icon-heart', to: '/favorites', count: commonStore.favorites.length }
])

const switchLocale = async (code: 'uz' | 'ru' | 'en') => {
  await setLocale(code)
  dayjs.locale(code)
}

const handleProfileClick = () => {
  if (!authStore.user) {
    authStore.openModal()
  }
}

const openCategories = () => {
  categoriesOpen.value = true
}
</script>

<template>
  <header
    v-bind="$attrs"
    class="py-4 bg-white max-md:rounded-b-2xl sticky top-0 z-50 transition-all duration-300"
    :class="{ 'shadow-lg transition-all duration-300': y>50 }"
  >
    <UContainer class="relative w-full bg-transparent">
      <!-- Left side: Navigation -->
      <div class="hidden md:flex items-center justify-between w-full gap-6">
        <div class="flex-y-center gap-6">
          <NuxtLinkLocale to="/">
            <NuxtImg
              src="/logo/logo.png"
              alt="piyola-market-logo"
              class="h-8 w-auto"
            />
          </NuxtLinkLocale>
          <AppGlassCard
            rounded
            class="p-1! h-12 cursor-pointer bg-secondary-200!"
            @click="openCategories"
          >
            <div class="rounded-full px-3 py-2.5 hover:bg-primary-200 transition-all duration-300 flex-y-center  gap-2">
              <UIcon
                name="i-heroicons-solid-squares-2x2"
                class="w-5 h-5 transition-all duration-300 shrink-0"
              />
              <span class="max-lg:hidden font-medium text-sm transition-all duration-300">{{ t('footer.catalogsTitle') }}</span>
            </div>
          </AppGlassCard>
        </div>
        <AppGlassCard
          class="h-12 grow flex-y-center gap-2 text-gray cursor-pointer bg-secondary-200!"
          rounded
          @click="isSearchOpen = true"
        >
          <UIcon
            name="i-heroicons-solid-magnifying-glass"
            class="w-5 h-5"
          />
          <span class="line-clamp-1">{{ t('search.placeholder') }}</span>
        </AppGlassCard>
        <div class="flex-y-center gap-4">
          <AppGlassCard
            rounded
            class="flex-y-center p-1! h-12 bg-secondary-200!"
          >
            <component
              :is="item.to ? NuxtLink : 'button'"
              v-for="item in rightActions"
              :key="item.label"
              :to="item.to ? localePath(item.to) : undefined"
              class="rounded-full px-3 py-2.5 hover:bg-primary-200 transition-all duration-300 flex-y-center  gap-2"
            >
              <div class="flex-center relative">
                <i
                  :class="item.icon"
                  class=" group-hover:text-green-500 text-lg transition-colors duration-200"
                />
                <div
                  v-if="item?.count"
                  class="w-4 h-4 rounded-full flex-center text-[10px] absolute translate-x-1/2 -translate-y-1/2 top-0 right-0 bg-red-500 text-white border border-white"
                >
                  {{ item.count }}
                </div>
              </div>
              <span class="max-lg:hidden font-normal text-sm leading-5 group-hover:text-green-500 transition-colors duration-200">
                {{ item.label }}
              </span>
            </component>
            <UDropdownMenu
              :items="[Object.keys(languages).map(l => ({ label: languages[l].label, onSelect: () => switchLocale(l), type: 'checkbox' as const, checked: l === locale }))]"
              :popper="{ placement: 'bottom-end' }"
            >
              <button
                name="languages button"
                aria-label="languages button"
                class="rounded-full px-3 py-2.5 hover:bg-primary-200 transition-all duration-300 flex-y-center  gap-2"
              >
                <i
                  class="icon-globe text-lg transition-colors duration-200 group-hover:text-green-500"
                />
                <span class="max-lg:hidden font-normal text-sm leading-5 group-hover:text-green-500 transition-colors duration-200">
                  {{ languages[locale].label }}
                </span>
              </button>
            </UDropdownMenu>
          </AppGlassCard>
          <AppGlassCard
            rounded
            class="flex-y-center h-12 p-1! cursor-pointer bg-secondary-200!"
            @click="authStore.user ? navigateTo(localePath('/profile/orders')) : handleProfileClick()"
          >
            <div
              class="rounded-full px-3 py-2.5 hover:bg-primary-200 transition-all duration-300 flex-y-center  gap-2"
            >
              <NuxtLinkLocale
                v-if="authStore.user"
                class="flex-y-center gap-2 group h-full"
              >
                <i
                  class="icon-profile text-lg "
                />
                <span class="font-normal text-sm leading-5 max-lg:hidden">
                  {{ $t('header.profile') }}
                </span>
              </NuxtLinkLocale>

              <button
                v-else
                name="button"
                aria-label="button label"
                class="flex-y-center gap-2 group h-full"
              >
                <i
                  class="icon-profile text-lg "
                />
                <span class="font-normal text-sm leading-5 max-lg:hidden">
                  {{ $t('header.login') }}
                </span>
              </button>
            </div>
          </AppGlassCard>
        </div>
        <!-- Right side: Actions -->
      </div>

      <!--      responsive header -->
      <div class="md:hidden">
        <MobileSearch />
      </div>
    </UContainer>
  </header>

  <GlobalSearch v-model="isSearchOpen" />
  <AppCategoriesDropdown
    v-model:open="categoriesOpen"
    :categories="commonStore.categories"
  />
</template>
