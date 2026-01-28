<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { onBeforeMount } from '#imports'

const breakpoints = useBreakpoints(breakpointsTailwind)
const localePath = useLocalePath()
const isSmaller = breakpoints.smallerOrEqual('md')

definePageMeta({
  middleware: ['checker'],
  layout: isSmaller ? 'mobile' : 'default'
})

onBeforeMount(() => {
  if (!isSmaller.value) navigateTo(localePath('/profile/orders'))
})
</script>

<template>
  <div class="md:hidden w-full">
    <MobileProfilePage />
  </div>
</template>
