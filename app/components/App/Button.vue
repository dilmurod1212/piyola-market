<script setup lang="ts">
interface Props {
  color?: 'black' | 'gray'
  size?: 'sm' | 'md' | 'lg'
}
withDefaults(defineProps<Props>(), {
  color: 'black',
  size: 'lg'
})
const sizes = {
  sm: 'h-10! rounded-xl!',
  md: 'h-12! rounded-2xl text-base',
  lg: 'h-14 rounded-2xl text-base'
}
</script>

<template>
  <UButton
    v-bind="$attrs"
    :variant="color === 'black' ? 'solid' : 'soft'"
    class="h-12 md:h-14 rounded-2xl flex justify-center sm:min-w-40 disabled:cursor-not-allowed!"
    :class="[sizes[size]]"
  >
    <slot />
  </UButton>
</template>
