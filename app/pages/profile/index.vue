<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const localePath = useLocalePath()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

definePageMeta({
  middleware: ['checker'],
  layout: 'default',
  layoutProps: {
    showMobileHeader: false
  }
})

watch(() => isSmaller.value, (value) => {
  if (!value) navigateTo(localePath('/profile/orders'))
})
onMounted(() => {
  if (!isSmaller.value) navigateTo(localePath('/profile/orders'))
})
</script>

<template>
  <div
    v-if="!isSmaller"
    class=" w-full"
  >
    <MobileProfilePage />
  </div>
</template>
