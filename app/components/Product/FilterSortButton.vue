<script setup lang="ts">
import useFilterStore from '~/stores/filter'
import { useDevice } from '#imports'

const props = defineProps<{
  sortOptions: {
    value: string
    label: string
  }[]
  sortLabels: {
    popular: string
    price_asc: string
    price_desc: string
    newest: string
  }
}>()
const { t } = useI18n()
const { isMobile } = useDevice()

const emit = defineEmits<{
  'open-mobile': []
}>()

const filterStore = useFilterStore()
const { state } = storeToRefs(filterStore)

const isActive = computed(() => !!state.value.sort)
const displayLabel = computed(() =>
  !state.value.sort ? t('filters.popular') : props.sortLabels[state.value.sort]
)
</script>

<template>
  <!-- Desktop -->
  <UPopover
    v-if="!isMobile"
    :ui="{ content: 'rounded-[16px]' }"
  >
    <UButton
      class="rounded-xl px-4 py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2"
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
          v-model="state.sort"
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
