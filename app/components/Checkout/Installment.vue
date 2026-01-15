<script setup lang="ts">
import GlassToggle from '~/components/App/GlassToggle.vue'

interface Props {
  modelValue: boolean
  duration: number
  monthlyPayment: number
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'update:duration'])

const durations = [24, 12, 6, 3]

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

const isActive = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const selectDuration = (val: number) => {
  emit('update:duration', val)
}
</script>

<template>
  <div class="p-6 rounded-[24px] bg-white border border-neutral-100 shadow-sm space-y-6">
    <div class="flex justify-between items-start">
      <h3 class="text-lg font-bold leading-6 max-w-[200px]">
        Muddatli to’lovga rasmiylashtirish
      </h3>
      <GlassToggle v-model="isActive" />
    </div>

    <div v-if="isActive" class="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div class="flex justify-between items-center text-sm font-medium">
        <span class="text-gray">Oylik to’lov</span>
        <span class="text-black">
          {{ formatPrice(monthlyPayment) }} so’mdan <span class="text-gray">x {{ duration }} oy</span>
        </span>
      </div>

      <div class="flex gap-2 bg-white">
        <button
          v-for="d in durations"
          :key="d"
          type="button"
          class="flex-1 h-10 rounded-xl text-sm font-medium transition-all duration-200"
          :class="[
            duration === d 
              ? 'bg-black text-white' 
              : 'bg-[#F8F8F8] text-black hover:bg-neutral-100'
          ]"
          @click="selectDuration(d)"
        >
          {{ d }} oy
        </button>
      </div>
    </div>
    
    <div v-else class="text-gray text-sm">
      Muddatli to'lovni yoqish orqali xaridingizni qismlarga bo'ling
    </div>
  </div>
</template>
