<script setup lang="ts">
const props = defineProps<{
  brands: any[]
  isMobile: boolean
}>()

const emit = defineEmits<{
  'open-mobile': []
}>()

const { t } = useI18n()

const modelValue = defineModel<number[]>({ required: true })

const isActive = computed(() => modelValue.value.length > 0)
</script>

<template>
  <!-- Desktop -->
  <UPopover
    v-if="!isMobile"
    :ui="{ content: 'rounded-[16px]' }"
  >
    <UButton
      :label="t('filters.brands')"
      trailing-icon="i-heroicons-chevron-down-20-solid"
      class="rounded-[12px] px-4 py-2 text-base leading-6 font-medium border-none shadow-none"
      :variant="isActive ? 'solid' : 'soft'"
      :class="{ 'bg-secondary-300!': !isActive }"
    />
    <template #content>
      <div class="p-4 w-64 max-h-64 overflow-y-auto">
        <UCheckboxGroup
          v-model="modelValue"
          :items="brands"
          value-key="id"
          :ui="{ fieldset: 'gap-y-2', label: 'text-base leading-6 text-[#010101]', item: 'items-center' }"
        >
          <template #label="{ item }">
            <div class="flex items-center gap-2">
              <img
                v-if="item.image"
                :src="item.image"
                class="w-6 h-6 object-contain"
                :alt="item.name"
              >
              {{ item.name }}
            </div>
          </template>
        </UCheckboxGroup>
      </div>
    </template>
  </UPopover>

  <!-- Mobile -->
  <UButton
    v-else
    :label="t('filters.brands')"
    trailing-icon="i-heroicons-chevron-down-20-solid"
    class="rounded-[12px] px-4 py-1 text-base leading-6 font-medium border-none shadow-none"
    :variant="isActive ? 'solid' : 'soft'"
    :class="{ 'bg-secondary-300!': !isActive }"
    @click="emit('open-mobile')"
  />
</template>
