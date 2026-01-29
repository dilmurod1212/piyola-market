<script setup lang="ts">
const hoveredRating = ref<number>(0)
const selectedRating = defineModel<number>({ default: 0 })
</script>

<template>
  <div class="flex gap-2 mb-2">
    <IconStar
      v-for="(item) in 5"
      :key="`comment-rating-${item}`"
      class="text-4xl lg:text-[48px] text-[#D1D1D1] transition-colors"
      :class="[
        'cursor-pointer transition-colors',
        (hoveredRating >= item || selectedRating >= item) ? 'text-[#010101]!' : 'fill-[#D1D1D1] '
      ]"
      @mouseenter="hoveredRating = item"
      @mouseleave="hoveredRating = 0"
      @click="selectedRating = item"
    />
  </div>
</template>
