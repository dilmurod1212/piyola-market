<script setup lang="ts">
const props = defineProps<{
  isMobile: boolean
  sortLabels: Record<string, string>
  sortOptions: { value: string, label: string }[]
}>()

const emit = defineEmits<{
  'open-mobile': []
}>()

const { t } = useI18n()

const modelValue = defineModel<string>({ required: true, default: 'popular' })

const isActive = computed(() => modelValue.value !== 'popular')
const displayLabel = computed(() =>
  modelValue.value === 'popular' ? t('filters.popular') : props.sortLabels[modelValue.value]
)
</script>

<template>
  <!-- Desktop -->
  <UPopover
    v-if="!isMobile"
    :ui="{ content: 'rounded-[16px]' }"
  >
    <UButton
      class="rounded-[12px] px-4 py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2"
      :variant="isActive ? 'solid' : 'soft'"
      :class="{ 'bg-secondary-300!': !isActive }"
    >
      <UIcon
        name="i-heroicons-arrows-up-down"
        class="w-5 h-5"
      />
      <span class="w-max">{{ displayLabel }}</span>
    </UButton>
    <template #content>
      <div class="p-4 w-60">
        <URadioGroup
          v-model="modelValue"
          :items="sortOptions"
          :ui="{ fieldset: 'gap-y-3' }"
        />
      </div>
    </template>
  </UPopover>

  <!-- Mobile -->
  <UButton
    v-else
    class="rounded-[12px] px-4 py-1 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2"
    :variant="isActive ? 'solid' : 'soft'"
    :class="{ 'bg-secondary-300!': !isActive }"
    @click="emit('open-mobile')"
  >
    <UIcon
      name="i-heroicons-arrows-up-down"
      class="w-5 h-5"
    />
    <span class="w-max">{{ displayLabel }}</span>
  </UButton>
</template>
