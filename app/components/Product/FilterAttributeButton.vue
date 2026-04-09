<script setup lang="ts">
import useFilterStore from '~/stores/filter'
import { useDevice } from '#imports'

const { isMobile } = useDevice()
const { locale } = useI18n()
const filterStore = useFilterStore()
const { state } = storeToRefs(filterStore)

const props = defineProps<{
  attribute: any
}>()

const emit = defineEmits<{
  'open-mobile': []
}>()

const isActive = computed(() =>
  props.attribute.items.some((item: any) => state.value.attributes.includes(item.id))
)

const isColorAttr = computed(() =>
  props.attribute.slug?.includes('color')
  || props.attribute.name.en?.toLowerCase() === 'color'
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
      class="rounded-xl px-4 py-2 text-base leading-6 font-medium border-none shadow-none capitalize"
      :variant="isActive ? 'solid' : 'soft'"
      :class="{ 'bg-secondary-300!': !isActive }"
    />
    <template #content>
      <div class="p-4 w-64 max-h-64 overflow-y-auto">
        <UCheckboxGroup
          v-model="state.attributes"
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
    class="rounded-xl px-4 py-1 text-base leading-6 font-medium border-none shadow-none capitalize"
    :variant="isActive ? 'solid' : 'soft'"
    :class="{ 'bg-secondary-300!': !isActive }"
    @click="emit('open-mobile')"
  />
</template>
