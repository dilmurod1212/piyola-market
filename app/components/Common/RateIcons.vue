<script setup lang="ts">
interface Props {
  disabled?: boolean
  rate?: number
  iconClass?: string
}

const props = defineProps<Props>()
const hoveredRating = defineModel<number>('hovered', {
  default: 0
})
const selectedRating = defineModel<number>({ default: 0 })

const emit = defineEmits<{
  (e: 'select', rate: number): void
}>()

onMounted(() => {
  if (props.rate)selectedRating.value = props.rate
})

const handleSelect = (rating: number) => {
  if (props.disabled) return
  selectedRating.value = rating
  emit('select', rating)
}
const handleHover = (rating: number) => {
  if (props.disabled) return
  hoveredRating.value = rating
}
</script>

<template>
  <div
    class="flex gap-2"
  >
    <IconStar
      v-for="(item) in 5"
      v-bind="$attrs"
      :key="`comment-rating-${item}`"
      class="text-4xl lg:text-[48px] text-[#D1D1D1] transition-colors"
      :class="[
        ' transition-colors',
        { 'cursor-pointer': !disabled },
        (hoveredRating >= item || selectedRating >= item) ? 'text-[#010101]!' : 'fill-[#D1D1D1]', iconClass
      ]"
      @mouseenter="handleHover(item)"
      @mouseleave="hoveredRating = 0"
      @click.stop.prevent="handleSelect(item)"
    />
  </div>
</template>
