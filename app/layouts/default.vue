<script setup lang="ts">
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
      <LayoutFooter class="max-md:hidden" />
      <LayoutMobileNavigation
        v-if="showNavigation"
        class="md:hidden"
      />
    </div>
    <AppAuthModal />
  </div>
</template>
