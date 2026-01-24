<script setup lang="ts">
</script>

<template>
  <div class="flex flex-col max-md:min-h-screen max-lg:bg-gray-50">
    <LayoutHeader />

    <div
      class="max-md:grow h-full md:min-h-screen max-md:pb-14 "
    >
      <slot />
    </div>
    <div>
      <LayoutFooter class="max-md:hidden" />
      <LayoutMobileNavigation class="md:hidden" />
    </div>
    <AppAuthModal />
  </div>
</template>
