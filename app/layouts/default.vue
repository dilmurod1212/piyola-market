<script setup lang="ts">
import { useDevice } from '#imports'

const { isMobile } = useDevice()
const route = useRoute()
const showNavigation = computed(() => route.meta.layoutProps?.showMobileNavigation ?? true)
const showHeader = computed(() => route.meta.layoutProps?.showMobileHeader ?? true)
</script>

<template>
  <div class="flex flex-col max-md:min-h-dvh bg-secondary-300">
    <LayoutHeader :class="{ 'max-md:hidden!': !showHeader }" />
    <main
      class="max-md:grow h-full md:min-h-dvh "
      :class="{ 'max-md:pb-[71px]': showNavigation }"
    >
      <slot />
    </main>
    <div>
      <template v-if="!isMobile">
        <LayoutFooter />
      </template>
      <template v-else>
        <LayoutMobileNavigation
          v-if="showNavigation"
        />
      </template>
    </div>
    <AppAuthModal />
  </div>
</template>
