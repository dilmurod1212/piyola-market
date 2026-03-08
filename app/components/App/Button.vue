<script setup lang="ts">
interface Props {
  color?: 'black' | 'gray'
  size?: 'sm' | 'md' | 'lg'
  iosStyle?: boolean
}
withDefaults(defineProps<Props>(), {
  color: 'black',
  size: 'md'

})
const sizes = {
  sm: 'h-10! rounded-xl! px-4',
  md: 'h-12! rounded-2xl text-base px-6',
  lg: 'md:h-14 rounded-2xl text-base px-6'
}
</script>

<template>
  <UButton
    v-bind="$attrs"
    :variant="color === 'black' ? 'solid' : 'soft'"
    class="h-12 rounded-2xl flex justify-center sm:min-w-40 disabled:cursor-not-allowed!"
    :class="[sizes[size], iosStyle && 'ios-order-btn']"
  >
    <slot />
  </UButton>
</template>

<style>
.ios-order-btn {
  position: relative;
  cursor: pointer;
  background: #08cb00;
  color: white;
  font-size: 16px;
  font-weight: 600;

  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15),
  inset 0 1px 0 rgba(255, 255, 255, 0.25);

  overflow: hidden;

  transition: transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1),
  box-shadow 0.12s ease;

  animation: microAttention 4s ease-in-out infinite;
}

/* hover — biroz ko'tariladi */
.ios-order-btn:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.18),
  inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

/* real press */
.ios-order-btn:active {
  transform: translateY(2px) scale(0.97);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18), inset 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* shine */
.ios-order-btn::after {
  content: "";
  position: absolute;
  top: -50%;
  left: -60%;
  width: 60%;
  height: 200%;

  background: linear-gradient(
    120deg,
    transparent,
    rgba(255, 255, 255, 0.35),
    transparent
  );

  transform: rotate(25deg);
  opacity: 0;
  animation: shineSweep 5s ease-in-out infinite;
}

@keyframes shineSweep {
  0% {
    left: -60%;
    opacity: 0;
  }
  15% {
    opacity: 0.6;
  }
  35% {
    left: 120%;
    opacity: 0;
  }
  100% {
    left: 120%;
    opacity: 0;
  }
}

/* micro vibration */
@keyframes microAttention {
  0% {
    transform: translateX(0);
  }
  92% {
    transform: translateX(0);
  }

  94% {
    transform: translateX(-1px);
  }
  96% {
    transform: translateX(1px);
  }
  98% {
    transform: translateX(-1px);
  }

  100% {
    transform: translateX(0);
  }
}
</style>
