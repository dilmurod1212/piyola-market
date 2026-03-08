<!-- components/ui/GlassCard.vue -->
<script setup lang="ts">
withDefaults(defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  rounded?: boolean
  tag?: string
  hoverable?: boolean
  glass?: boolean
  showBg?: boolean
}>(), {
  size: 'md',
  hoverable: true,
  showBg: true
})

const sizeClasses = {
  'xs': {
    card: 'rounded-lg p-2',
    border: 'rounded-lg'
  },
  'sm': {
    card: 'rounded-xl p-3',
    border: 'rounded-xl'
  },
  'md': {
    card: 'rounded-2xl px-5 py-[14px]',
    border: 'rounded-2xl'
  },
  'lg': {
    card: 'rounded-2xl p-5',
    border: 'rounded-2xl'
  },
  'xl': {
    card: 'rounded-3xl p-6',
    border: 'rounded-3xl'
  },
  '2xl': {
    card: 'rounded-3xl p-8',
    border: 'rounded-3xl'
  }
}
</script>

<template>
  <component
    :is="tag || 'div'"
    class="relative overflow-hidden transition-shadow duration-300"
    :class="[
      sizeClasses[size].card,
      rounded && 'rounded-full!',
      hoverable && 'hover:shadow-sm hover:shadow-black/10',
      glass && 'backdrop-blur-sm',
      showBg && 'glass-card-bg'
    ]"
  >
    <div
      class="absolute inset-0 pointer-events-none glass-border"
      :class="[sizeClasses[size].border, rounded && 'rounded-full!']"
    />

    <slot />
  </component>
</template>

<style scoped>
.glass-card-bg {
  background:
    linear-gradient(
      135deg,
      rgba(0, 0, 0, 0.08) 0%,
      rgba(0, 0, 0, 0.05) 15%,
      rgba(0, 0, 0, 0.02) 35%,
      transparent 60%
    ),
    rgba(255, 255, 255, 0.5);
}

.glass-border {
  padding: 1px;
  background: linear-gradient(
    165deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(255, 255, 255, 0.3) 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.7) 75%,
    rgba(255, 255, 255, 0.3) 100%
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}
</style>
