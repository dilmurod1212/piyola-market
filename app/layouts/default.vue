<script setup lang="ts">
const route = useRoute()

const colors = ref({
  profile: 'bg-muted'
})
</script>

<template>
  <div>
    <LayoutHeader />

    <div
      class="min-h-screen"
      :class="[colors[route.path.split('/').at(1)]]"
    >
      <slot />
    </div>

    <LayoutFooter />
    <AppAuthModal />
  </div>
</template>
