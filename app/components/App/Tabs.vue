<script setup lang="ts">
defineProps<{
  ui?: any
}>()
const uiOptions = {
  trigger: 'sm:min-w-30 data-[state=active]:text-neutral-900!',
  indicator: 'rounded-lg bg-white',
  list: 'rounded-xl bg-muted'
}
</script>

<template>
  <UTabs
    :ui="{
      ...uiOptions,
      ...ui
    }"
  />
</template>
