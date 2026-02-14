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
  sm: 'h-10! rounded-xl! px-4',
  md: 'h-12! rounded-2xl text-base px-4',
  lg: 'md:h-14 rounded-2xl text-base px-6'
}
</script>

<template>
  <UButton
    v-bind="$attrs"
    :variant="color === 'black' ? 'solid' : 'soft'"
    class="h-12 rounded-2xl flex justify-center sm:min-w-40 disabled:cursor-not-allowed!"
    :class="[sizes[size]]"
  >
    <slot />
  </UButton>
</template>
