<script setup lang="ts">
import { parseAmount } from '~/utils'

const props = defineProps<{
  min: string
  max: string
  isMobile: boolean
  isActive: boolean
}>()

const emit = defineEmits<{
  'open-mobile': []
  'apply': [min: number | null, max: number | null]
}>()

const { t } = useI18n()

const minValue = ref<string | null>(null)
const maxValue = ref<string | null>(null)

function handleApply(close: () => void) {
  const min = minValue.value ? parseAmount(minValue.value) : null
  const max = maxValue.value ? parseAmount(maxValue.value) : null
  emit('apply', min, max)
  close()
}

function formatInput(value: string | null): string | null {
  return value ? formatAmountInput(value) : null
}

watch(() => [props.min, props.max], ([min, max]) => {
  minValue.value = min
  maxValue.value = max
}, { immediate: true })
onMounted(() => {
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
      :class="{ 'bg-secondary-300!': !isActive }"
    />
    <template #content="{ close }">
      <div class="p-4 w-72">
        <div class="flex items-center gap-2 mb-4">
          <UInput
            v-model="minValue"
            :placeholder="t('filters.min')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
            @update:model-value="minValue = formatInput($event)"
          />
          <span class="text-neutral-400">-</span>
          <UInput
            v-model="maxValue"
            :placeholder="t('filters.max')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
            @update:model-value="maxValue = formatInput($event)"
          />
        </div>
        <UButton
          block
          :label="t('filters.apply')"
          class="rounded-xl"
          @click="handleApply(close)"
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
    :class="{ 'bg-secondary-300!': !isActive }"
    @click="emit('open-mobile')"
  />
</template>
