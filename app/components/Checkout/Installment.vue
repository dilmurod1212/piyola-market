<script setup lang="ts">
interface Props {
  modelValue: boolean
  duration: number
  monthlyPayment: number
  availableDurations?: number[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  availableDurations: () => [3, 6, 12, 24]
})

const emit = defineEmits(['update:modelValue', 'update:duration'])

const { t, locale } = useI18n()

const durations = computed(() => {
  return props.availableDurations.length > 0
    && props.availableDurations
})

const formatPrice = (val: number) => val.toLocaleString(locale)

const isActive = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val)
})

const selectDuration = (val: number) => {
  emit('update:duration', val)
}
</script>

<template>
  <div class="p-4 sm:p-6 rounded-t-2xl md:rounded-2xl bg-white md:space-y-4">
    <div class="flex-center-between">
      <h3 class="md:text-xl font-semibold leading-6 md:max-w-[200px]">
        {{ t('checkout.installment_submit') }}
      </h3>
      <AppGlassToggle v-model="isActive" />
    </div>
    <div
      v-if="$slots.content"
      class=""
    >
      <slot name="content" />
    </div>

    <div
      v-if="isActive"
      class="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300 max-md:hidden"
    >
      <div class="flex justify-between items-center">
        <span class="text-gray">
          {{ t('checkout.monthly_payment') }}
        </span>
        <span class="text-primary font-medium">
          {{ formatPrice(monthlyPayment) }} {{ t('common.sum') }}
          <span class="text-gray">
            × {{ duration }} {{ t('common.month') }}
          </span>
        </span>
      </div>
      <div
        v-if="loading"
        class="flex gap-2 bg-white"
      >
        <USkeleton
          v-for="item in 3"
          :key="`duration-skeleton-${item}`"
          class="h-8 w-20 rounded-[40px]"
        />
      </div>
      <div
        v-else
        class="flex gap-2 bg-white"
      >
        <button
          v-for="d in durations"
          :key="d"
          :name="`installment-duration-${d}`"
          :aria-label="`installment-duration-${d}`"
          type="button"
          class="py-2 px-4 rounded-[40px] leading-4 font-medium transition-all duration-200"
          :class="[
            duration === d
              ? 'bg-primary text-white'
              : 'bg-[#F8F8F8] text-primary hover:bg-neutral-100'
          ]"
          @click="selectDuration(d)"
        >
          {{ d }} {{ t('common.month') }}
        </button>
      </div>
    </div>

    <div
      v-else
      class="text-gray text-sm max-md:hidden"
    >
      {{ t('checkout.installment_desc') }}
    </div>
  </div>
</template>
