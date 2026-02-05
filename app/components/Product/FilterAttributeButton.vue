<script setup lang="ts">
const props = defineProps<{
  attribute: any
  selectedAttributes: number[]
  isMobile: boolean
  locale: string
}>()

const emit = defineEmits<{
  'update:selected': [ids: number[]]
  'open-mobile': []
}>()

const localSelected = computed({
  get: () => props.selectedAttributes,
  set: val => emit('update:selected', val)
})

const isActive = computed(() =>
  props.attribute.items.some((item: any) => props.selectedAttributes.includes(item.id))
)

const isColorAttr = computed(() =>
  props.attribute.slug?.includes('color')
  || props.attribute.name.en?.toLowerCase() === 'color'
)

const buttonClass = computed(() =>
  isActive.value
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
      :label="attribute.name[locale]"
      trailing-icon="i-heroicons-chevron-down-20-solid"
      class="rounded-[12px] px-4 py-2 text-base leading-6 font-medium border-none shadow-none capitalize"
      :variant="isActive ? 'solid' : 'soft'"
      color="neutral"
    />
    <template #content>
      <div class="p-4 w-64 max-h-64 overflow-y-auto">
        <UCheckboxGroup
          v-model="localSelected"
          :items="attribute.items"
          value-key="id"
          :ui="{ fieldset: 'gap-y-2', label: 'text-base leading-6 text-[#010101]', item: 'items-center' }"
        >
          <template #label="{ item }">
            <div
              v-if="isColorAttr"
              class="flex items-center gap-2"
            >
              <div
                class="w-5 h-5 rounded-full border border-gray-200"
                :style="{ backgroundColor: item.color || '#ccc' }"
              />
              {{ item.name[locale] }}
            </div>
            <span v-else>{{ item.name[locale] }}</span>
          </template>
        </UCheckboxGroup>
      </div>
    </template>
  </UPopover>

  <!-- Mobile -->
  <UButton
    v-else
    :label="attribute.name[locale]"
    trailing-icon="i-heroicons-chevron-down-20-solid"
    class="rounded-[12px] px-4 py-1 text-base leading-6 font-medium border-none shadow-none capitalize"
    :variant="isActive ? 'solid' : 'soft'"
    color="neutral"
    @click="emit('open-mobile')"
  />
</template>
