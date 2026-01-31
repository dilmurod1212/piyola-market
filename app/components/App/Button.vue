<script setup lang="ts">
interface Props {
  color?: 'black' | 'gray'
}
withDefaults(defineProps<Props>(), {
  color: 'black'
})
</script>

<template>
  <UButton
    v-bind="$attrs"
    :variant="color === 'black' ? 'solid' : 'ghost'"
    :class="[{ 'bg-secondary-300': color === 'gray' }]"
    class="h-12 md:h-14 flex justify-center rounded-2xl sm:min-w-40 disabled:cursor-not-allowed!"
  >
    <slot />
  </UButton>
</template>
