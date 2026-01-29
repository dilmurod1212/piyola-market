<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const breakpoints = useBreakpoints(breakpointsTailwind)
const localePath = useLocalePath()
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
  <div class="md:hidden w-full">
    <MobileProfilePage />
  </div>
</template>
