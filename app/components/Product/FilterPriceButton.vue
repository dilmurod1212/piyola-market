<script setup lang="ts">
const props = defineProps<{
  isMobile: boolean
  isActive: boolean
}>()

const emit = defineEmits<{
  'open-mobile': []
}>()

const { t } = useI18n()

const priceMin = defineModel<number | null>('min')
const priceMax = defineModel<number | null>('max')

const buttonClass = computed(() =>
  props.isActive
    ? 'bg-[#010101] text-white hover:bg-neutral-900'
    : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'
)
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
      :class="buttonClass"
    />
    <template #content="{ close }">
      <div class="p-4 w-72">
        <div class="flex items-center gap-2 mb-4">
          <UInput
            v-model="priceMin"
            type="number"
            :placeholder="t('filters.min')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
          />
          <span class="text-neutral-400">-</span>
          <UInput
            v-model="priceMax"
            type="number"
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
    :class="buttonClass"
    @click="emit('open-mobile')"
  />
</template>
