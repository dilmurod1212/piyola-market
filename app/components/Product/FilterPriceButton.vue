<script setup lang="ts">
import { parseAmount } from '~/utils'

defineProps<{
  isMobile: boolean
  isActive: boolean
}>()

const emit = defineEmits<{
  'open-mobile': []
}>()

const { t } = useI18n()

let maxTimeout: ReturnType<typeof setTimeout>
let minTimeout: ReturnType<typeof setTimeout>

const priceMin = defineModel<number | null>('min')
const priceMax = defineModel<number | null>('max')

const minValue = ref<string | null>(null)
const maxValue = ref<string | null>(null)

watch(() => [minValue.value, maxValue.value], ([min, max]) => {
  if (min) {
    minValue.value = formatAmountInput(min)
    clearTimeout(minTimeout)
    minTimeout = setTimeout(() => {
      priceMin.value = parseAmount(minValue.value)
    }, 300)
  }
  if (max) {
    maxValue.value = formatAmountInput(max)
    clearTimeout(maxTimeout)
    maxTimeout = setTimeout(() => {
      priceMax.value = parseAmount(maxValue.value)
    }, 300)
  }
}, { flush: 'sync' })

watchEffect(() => {
  if (priceMin.value) minValue.value = String(priceMin.value)
  else minValue.value = null
  if (priceMax.value) maxValue.value = String(priceMax.value)
  else maxValue.value = null
})
</script>

<template>
  <!-- Desktop -->
  <UPopover
    v-if="!isMobile"
    :ui="{ content: 'rounded-[16px]' }"
  >
    <UButton
      :label="t('filters.price')"
      trailing-icon="i-heroicons-chevron-down-20-solid"
      class="rounded-[12px] px-4 py-2 text-base leading-6 font-medium border-none shadow-none"
      :variant="isActive ? 'solid' : 'soft'"
      color="neutral"
    />
    <template #content="{ close }">
      <div class="p-4 w-72">
        <div class="flex items-center gap-2 mb-4">
          <UInput
            v-model="minValue"
            :placeholder="t('filters.min')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
          />
          <span class="text-neutral-400">-</span>
          <UInput
            v-model="maxValue"
            :placeholder="t('filters.max')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
          />
        </div>
        <UButton
          block
          :label="t('filters.apply')"
          class="rounded-xl bg-black text-white hover:bg-neutral-900"
          @click="close()"
        />
      </div>
    </template>
  </UPopover>

  <!-- Mobile -->
  <UButton
    v-else
    :label="t('filters.price')"
    trailing-icon="i-heroicons-chevron-down-20-solid"
    class="rounded-[12px] px-4 py-1 text-base leading-6 font-medium border-none shadow-none"
    :variant="isActive ? 'solid' : 'soft'"
    color="neutral"
    @click="emit('open-mobile')"
  />
</template>
