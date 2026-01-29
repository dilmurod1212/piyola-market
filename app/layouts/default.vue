<script setup lang="ts">
const route = useRoute()
const showNavigation = computed(() => route.meta.layoutProps?.showMobileNavigation ?? true)
const showHeader = computed(() => route.meta.layoutProps?.showMobileHeader ?? true)
</script>

<template>
  <div class="flex flex-col max-md:min-h-screen max-max:bg-gray-50">
    <LayoutHeader :class="{ 'max-md:hidden!': !showHeader }" />
    <div
      class="max-md:grow h-full md:min-h-screen "
      :class="{ 'max-md:pb-16': showNavigation }"
    >
      <slot />
    </div>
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
