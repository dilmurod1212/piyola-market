<script setup lang="ts">
import { string } from 'zod'

const props = withDefaults(defineProps<{
  ui?: any
  addMinWidth?: string | boolean
}>(), {
  addMinWidth: 'sm:min-w-30'
})
const uiOptions = {
  trigger: `data-[state=active]:text-primary! ${props.addMinWidth ? props.addMinWidth : ''}`,
  indicator: 'rounded-lg bg-white',
  list: 'rounded-xl  bg-secondary-300'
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
