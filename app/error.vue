<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'

const localePath = useLocalePath()
const { t } = useI18n()

const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)

const items = computed(() => ([
  { label: t('order_success.breadcrumb_home'), to: localePath('/') },
  { label: t('main.page_not_found') }
]))
</script>

<template>
  <div class="min-h-dvh flex flex-col max-md:bg-gray-50">
    <MobilePageHeader
      :title="t('main.page_not_found')"
      :show-left="false"
    />
    <div class="max-md:hidden">
      <LayoutHeader />
      <UContainer class="py-6">
        <AppBreadcrumbs :items="items" />
      </UContainer>
    </div>

    <UContainer class="flex-1 flex flex-col items-center justify-center py-12 text-center rounded-2xl bg-white mb-2">
      <div>
        <img
          class=""
          :width="isMobile ? 230 : 300"
          src="/shape/404.svg"
          alt="404-svg"
        >
      </div>
      <h2 class="text-xl font-bold mt-6">
        {{ t('main.page_not_found_title') }}
      </h2>
      <p class="text-gray-500 mt-2">
        {{ t('main.page_not_found_description') }}
      </p>
      <div class="max-md:w-full">
        <AppButton
          size="md"
          class="mt-8 px-6 max-md:w-full"
          :to="localePath('/')"
          :label="t('main.back_to_home')"
        />
      </div>
    </UContainer>

    <LayoutFooter class="max-md:hidden" />
    <LayoutMobileNavigation class="md:hidden" />
  </div>
</template>
