<!-- components/ui/NeuButton.vue -->
<script setup lang="ts">
defineProps<{
  label?: string
  icon?: string
  loading?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <UButton
    :disabled="disabled || loading"
    class="neu-btn shrink-0 rounded-full flex items-center justify-center text-white/80 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
    :class="{
      'w-10 h-10': size === 'sm',
      'w-12 h-12': size === 'md' || !size,
      'w-14 h-14': size === 'lg'
    }"
  >
    <UIcon
      v-if="loading"
      name="i-heroicons-arrow-path"
      class="w-5 h-5 animate-spin"
    />
    <UIcon
      v-else-if="icon"
      :name="icon"
      class="w-5 h-5"
    />
    <slot v-else>
      {{ label }}
    </slot>
  </UButton>
</template>
