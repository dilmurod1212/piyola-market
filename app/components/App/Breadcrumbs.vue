<script setup lang="ts">
defineProps<{
  items: {
    label: string
    to?: string
    icon?: string
  }[]
}>()
</script>

<template>
  <UBreadcrumb
    :items="items"
    :ui="{
      list: 'gap-2',
      item: 'text-[#8F8FA1] text-sm',
      link: 'text-[#8F8FA1] text-sm'
    }"
  />
</template>
