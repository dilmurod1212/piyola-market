<script setup>
const route = useRoute()
const showNavigation = computed(() => route.meta.layoutProps?.showMobileNavigation)
</script>

<template>
  <div class="flex flex-col min-h-screen max-md:bg-gray-50">
    <div class="max-md:hidden sticky top-0 left-0 z-50 transition-all duration-300">
      <LayoutHeader />
    </div>

    <div
      class="max-md:grow h-full md:min-h-screen"
      :class="{ 'max-md:pb-18': showNavigation }"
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
  </div>
</template>
