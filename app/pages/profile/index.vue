<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'

const localePath = useLocalePath()
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)

definePageMeta({
  middleware: ['checker'],
  layoutProps: {
    showMobileHeader: false
  }
})

watch(() => isMobile.value, (value) => {
  if (!value) navigateTo(localePath('/profile/orders'))
})
onMounted(() => {
  if (!isMobile.value) navigateTo(localePath('/profile/orders'))
})
</script>

<template>
  <div
    class="w-full"
  >
    <MobileProfilePage />
  </div>
</template>
