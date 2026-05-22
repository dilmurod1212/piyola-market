<script setup lang="ts">
import { useCommonStore } from '~/stores/common'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const { t } = useI18n()
const commonStore = useCommonStore()
const localePath = useLocalePath()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('sm')

await useAsyncData('favorites-list', () => commonStore.fetchFavorites())

useSeoMeta({
  title: () => t('favorites.title'),
  robots: 'noindex, nofollow'
})
definePageMeta({
  layout: 'default',
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})
</script>

<template>
  <div class="bg-white md:min-h-dvh">
    <MobilePageHeader
      :title="t('favorites.title')"
      class="md:hidden bg-white!"
    >
      <template #left>
        <UButton
          icon="i-lucide-arrow-left"
          size="xl"
          class="rounded-full bg-muted"
          variant="ghost"
          :to="localePath('/profile')"
        />
      </template>
    </MobilePageHeader>
    <UContainer class="py-4 sm:py-6 md:py-10 max-md:rounded-2xl max-md:bg-secondary-50">
      <h1 class="text-3xl font-bold mb-8 max-md:hidden">
        {{ t('favorites.title') }}
      </h1>

      <div
        v-if="commonStore.favorites.length"
        class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2 sm:gap-3 md:gap-4 lg:gap-5"
      >
        <ProductCard
          v-for="product in commonStore.favorites"
          :key="product.id"
          :product="product"
        />
      </div>

      <div
        v-else
        class="py-10 text-center"
      >
        <div class="w-full">
          <NuxtImg
            class="w-full max-w-[250px] mx-auto mb-4"
            src="/shape/empty-favorites.svg"
            alt="Empty favorites"
          />
        </div>
        <h2 class="text-xl font-bold dark:text-white mb-2">
          {{ $t('favorites.no_favorites') }}
        </h2>
        <p class="text-neutral-500 mb-6">
          {{ $t('common.add_to_favorites_hint') }}
        </p>
        <div>
          <AppButton
            :label="$t('common.go_to_catalog')"
            class="inline-flex min-w-40"
            :to="localePath('/')"
            :block="isSmaller"
          />
        </div>
      </div>
    </UContainer>
  </div>
</template>
