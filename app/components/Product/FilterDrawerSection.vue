<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <div class="rounded-[24px] bg-white p-4 sm:p-6">
    <h3 class="text-xl font-semibold mb-3 text-neutral-900 dark:text-white">
      {{ title }}
    </h3>
    <slot />
  </div>
</template>
