<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits(['update:modelValue'])

const toggle = () => {
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    type="button"
    class="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full transition-all duration-300 focus:outline-none"
    :class="[
      modelValue ? 'bg-[#10D85A]' : 'bg-[#EAEAEA]'
    ]"
    @click="toggle"
  >
    <!-- Background track glow/shadow logic can be added to the button itself or a layer -->
    
    <span
      class="pointer-events-none flex h-7 w-10 translate-x-1 rounded-full transition-all duration-300 ease-in-out items-center justify-center"
      :class="[
        modelValue ? 'translate-x-[18px] toggle-active' : 'translate-x-0.5 toggle-inactive'
      ]"
    >
      <!-- The glass circle -->
      <span class="w-full h-full rounded-full bg-white/40 backdrop-blur-[2px]" />
    </span>
  </button>
</template>

<style scoped>
.toggle-active {
  box-shadow: 
    0px 2px 32px 0px #00CA4833,
    0.5px 0.5px 2px 0px #00000008,
    inset -1.75px -2.75px 1px 0px #00FF7E,
    inset -1.5px -2px 0.5px 0px #01CA47,
    inset -1px 1.5px 0.5px 0px #01CA47,
    inset -2px 4px 4px 0px #00000014,
    inset -1px -1px 0px 0px #FFFFFF,
    inset 0.5px 0.5px 0px 0px #005C224D;
}

.toggle-inactive {
  box-shadow: 
    0px 2px 32px 0px #00CA4833,
    0.5px 0.5px 2px 0px #00000008,
    inset -3px -2.5px 0.5px 0px #EBEBEC,
    inset -3px 2.5px 0.5px 0px #EBEBEC,
    inset -2px 4px 4px 0px #00000014,
    inset -1.5px -1.5px 0px 0px #FFFFFF,
    inset 0.5px 0.5px 0px 0px #005C2299;
}
</style>
