<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{ product: Product }>()
const commonStore = useCommonStore()

const animating = ref(false)
const showParticles = ref(false)
const isFavorite = computed(() => commonStore.favoriteIds.has(props.product.id))

const toggleFavorite = () => {
  if (!isFavorite.value) {
    animating.value = true
    showParticles.value = true
    setTimeout(() => {
      animating.value = false
    }, 500)
    setTimeout(() => {
      showParticles.value = false
    }, 600)
  }
  commonStore.toggleFavorite(props.product)
}
</script>

<template>
  <button
    name="Favorite button"
    aria-label="Favorite button"
    class="relative w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95"
    @click.stop.prevent="toggleFavorite"
  >
    <span
      v-if="showParticles"
      class="absolute inset-0 pointer-events-none"
    >
      <span
        v-for="i in 6"
        :key="i"
        class="absolute left-1/2 top-1/2 w-1 h-1 rounded-full bg-red-400 animate-particle"
        :style="{ '--angle': `${i * 60}deg`, 'animationDelay': `${i * 30}ms` }"
      />
    </span>

    <span
      v-if="showParticles"
      class="absolute inset-0 rounded-full border-2 border-red-400 animate-ring"
    />

    <UIcon
      v-if="isFavorite"
      name="i-heroicons-solid-heart"
      class="w-5 h-5 relative z-10 text-red-500"
      :class="animating ? 'animate-heart-pop' : ''"
    />
    <UIcon
      v-else
      name="i-heroicons-heart"
      class="w-5 h-5 relative z-10"
    />
  </button>
</template>

<style scoped>
@keyframes heart-pop {
  0% { transform: scale(1); }
  15% { transform: scale(0.6); }
  30% { transform: scale(1.3); }
  50% { transform: scale(0.9); }
  70% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

@keyframes particle {
  0% {
    transform: translate(-50%, -50%) rotate(var(--angle)) translateY(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) rotate(var(--angle)) translateY(-14px) scale(0);
    opacity: 0;
  }
}

@keyframes ring {
  0% { transform: scale(0.5); opacity: 1; }
  100% { transform: scale(1.4); opacity: 0; }
}

.animate-heart-pop { animation: heart-pop 0.5s ease-out; }

.animate-particle {
  opacity: 0;
  animation: particle 0.5s ease-out forwards;
}

.animate-ring {
  opacity: 0;
  animation: ring 0.4s ease-out forwards;
}
</style>
