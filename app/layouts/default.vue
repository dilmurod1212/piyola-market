<script setup lang="ts">
</script>

<template>
  <div>
    <LayoutHeader />

    <div
      class="min-h-screen max-md:pb-14"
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
