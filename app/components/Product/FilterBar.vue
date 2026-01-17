<script setup lang="ts">
import type { IFilterOptions } from '~/types/product.types'

const props = defineProps<{
  categoryId: number | null
  options: IFilterOptions | null
  initialBrands?: number[]
  initialPrice?: { min: number | null, max: number | null }
}>()

const emit = defineEmits<{
  'update:categoryId': [id: number | null]
  'filter:brands': [brands: number[]]
  'filter:price': [price: { min: number | null, max: number | null }]
}>()

const commonStore = useCommonStore()

const { locale } = useI18n()

// Filters Data
const selectedBrands = ref<number[]>(props.initialBrands || [])
const priceMin = ref<number | null>(props.initialPrice?.min || null)
const priceMax = ref<number | null>(props.initialPrice?.max || null)
const selectedSort = ref('popular')

// Watch props
watch(() => props.initialBrands, (val) => {
  if (val) selectedBrands.value = val
})

watch(() => props.initialPrice, (val) => {
  if (val) {
    priceMin.value = val.min
    priceMax.value = val.max
  }
})

// Price helper
const appliedPrice = computed(() => {
  if (priceMin.value || priceMax.value) {
    return true
  }
  return false
})

const clearFilters = () => {
  selectedBrands.value = []
  priceMin.value = null
  priceMax.value = null
  emit('filter:brands', [])
  emit('filter:price', { min: null, max: null })
}

// Watchers
watch(selectedBrands, (val) => {
  emit('filter:brands', val)
})

watch([priceMin, priceMax], () => {
  emit('filter:price', { min: priceMin.value, max: priceMax.value })
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 py-4 overflow-x-auto no-scrollbar">
    <!-- Sort -->
    <UButton
      class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none ring-0"
    >
      <UIcon
        name="i-heroicons-arrows-up-down"
        class="w-4 h-4 mr-2"
      />
      {{ selectedSort === 'popular' ? 'Sort by Price' : selectedSort }}
    </UButton>

    <!-- Filter Button -->
    <UButton
      icon="i-heroicons-adjustments-horizontal"
      label="Filter"
      class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none"
    />

    <!-- Clothes type (Categories) -->
    <UPopover>
      <UButton
        label="Clothes type"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none"
      />
      <template #content>
        <div class="p-4 w-64 max-h-80 overflow-y-auto">
          <div class="space-y-1">
            <div
              v-for="cat in commonStore.categories"
              :key="cat.id"
            >
              <div class="font-bold text-sm mb-1 mt-2 text-neutral-900 dark:text-white">
                {{ cat.name[locale] }}
              </div>
              <div class="pl-2 space-y-1">
                <button
                  v-for="sub in cat.children"
                  :key="sub.id"
                  class="block w-full text-left text-sm py-1 px-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  :class="{ 'text-primary-500 font-medium bg-neutral-50 dark:bg-neutral-800': categoryId === sub.id, 'text-neutral-600 dark:text-neutral-400': categoryId !== sub.id }"
                  @click="$emit('update:categoryId', sub.id)"
                >
                  {{ sub.name[locale] }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </UPopover>

    <!-- Price -->
    <UPopover>
      <UButton
        color="neutral"
        label="Price"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none"
        :class="{ 'ring-2 ring-primary-500': appliedPrice }"
      />
      <template #content>
        <div class="p-4 w-72">
          <div class="flex items-center gap-2 mb-4">
            <UInput
              v-model="priceMin"
              type="number"
              placeholder="Min"
              class="w-full"
              size="sm"
            />
            <span class="text-neutral-400">-</span>
            <UInput
              v-model="priceMax"
              type="number"
              placeholder="Max"
              class="w-full"
              size="sm"
            />
          </div>
        </div>
      </template>
    </UPopover>

    <!-- Dynamic Attributes (Size, Color, Season, etc.) -->
    <template v-if="options?.attributes">
      <UPopover
        v-for="attr in options.attributes"
        :key="attr.id"
        :ui="{ wrapper: '' }"
      >
        <UButton
          color="neutral"
          :label="attr.name[locale] || attr.slug"
          trailing-icon="i-heroicons-chevron-down-20-solid"
          class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none"
        />
        <template #content>
          <div class="p-4 w-64 max-h-64 overflow-y-auto">
            <!-- Assuming generic values for now -->
            <ul class="space-y-1">
              <li
                v-for="val in attr.values"
                :key="val.id"
                class="flex items-center gap-2"
              >
                <span class="text-sm">{{ typeof val.value === 'object' ? (val.value as any)[locale] : val.value }}</span>
              </li>
            </ul>
          </div>
        </template>
      </UPopover>
    </template>

    <!-- Fallback if no options loaded yet (standard placeholders from mockup) -->
    <template v-else>
      <UButton
        v-for="label in ['Size', 'Color', 'Season']"
        :key="label"
        color="neutral"
        :label="label"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none"
      />
    </template>

    <!-- Brand -->
    <UPopover>
      <UButton
        label="Brand"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-lg px-4 py-2 text-sm font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-none shadow-none"
        :class="{ 'ring-2 ring-primary-500': selectedBrands.length > 0 }"
      />
      <template #content>
        <div class="p-4 w-64 max-h-64 overflow-y-auto">
          <UCheckboxGroup
            v-model="selectedBrands"
            :items="options?.brands?.length ? options.brands : commonStore.brands"
            value-key="id"
            label-key="name"
          />
        </div>
      </template>
    </UPopover>

    <!-- Clear Filter -->
    <UButton
      v-if="selectedBrands.length || appliedPrice"
      color="neutral"
      label="Clear filter"
      class="rounded-lg ml-auto bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 border-none shadow-none"
      @click="clearFilters"
    />
  </div>
</template>
