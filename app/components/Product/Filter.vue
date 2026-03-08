<script setup lang="ts">
import type { IFilterOptions } from '~/types/product.types'

const props = defineProps<{
  modelValue: number[]
  options: IFilterOptions | null
  initialBrands?: number[]
  initialPrice?: { min: number | null, max: number | null }
}>()

const emit = defineEmits<{
  'update:modelValue': [ids: number[]]
  'filter:brands': [brands: number[]]
  'filter:price': [price: { min: number | null, max: number | null }]
}>()

const commonStore = useCommonStore()
const { locale } = useI18n()

onMounted(() => {
  if (!commonStore.brands.length) {
    commonStore.fetchBrands()
  }
})

const selectedCategories = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val)
})

const openParents = ref<number[]>([])
const toggleParent = (id: number) => {
  if (openParents.value.includes(id)) {
    openParents.value = openParents.value.filter(i => i !== id)
  } else {
    openParents.value.push(id)
  }
}

// Helper to handle multiple selection since UCheckbox v-model array might have type issues
const toggleSelection = (id: number, checked: boolean) => {
  const current = [...props.modelValue]
  if (checked) {
    if (!current.includes(id)) emit('update:modelValue', [...current, id])
  } else {
    emit('update:modelValue', current.filter(i => i !== id))
  }
}

// Auto-expand parents if they or their children are selected
watch(
  [() => props.modelValue, () => props.options?.categories],
  ([vals, categories]) => {
    if (!vals?.length || !categories?.length) return

    categories.forEach((parent) => {
      const isParentSelected = vals.includes(parent.id)
      const isChildSelected = parent.children?.some(child => vals.includes(child.id))

      if ((isParentSelected || isChildSelected) && !openParents.value.includes(parent.id)) {
        openParents.value.push(parent.id)
      }
    })
  },
  { immediate: true, deep: true }
)

// --- Brands ---
const selectedBrands = ref<number[]>(props.initialBrands || [])

watch(() => props.initialBrands, (val) => {
  if (val) selectedBrands.value = val
})

watch(selectedBrands, (val) => {
  emit('filter:brands', val)
})

// --- Price ---
const priceMin = ref<number | null>(props.initialPrice?.min || null)
const priceMax = ref<number | null>(props.initialPrice?.max || null)

watch(() => props.initialPrice, (val) => {
  if (val) {
    priceMin.value = val.min
    priceMax.value = val.max
  }
})

watch([priceMin, priceMax], () => {
  emit('filter:price', { min: priceMin.value, max: priceMax.value })
})
</script>

<template>
  <div class="rounded-3xl bg-white shadow dark:bg-neutral-800 space-y-5 p-5">
    <!-- CATEGORIES -->
    <div>
      <h3 class="font-bold text-base mb-4 dark:text-white">
        {{ $t('filters.categories') }}
      </h3>

      <div class="space-y-3">
        <template
          v-for="parent in options?.categories"
          :key="parent.id"
        >
          <div class="space-y-1">
            <div class="flex items-center justify-between group">
              <UCheckbox
                v-if="parent.children?.length"
                :model-value="openParents.includes(parent.id)"
                :value="parent.id"
                :label="parent.name[locale]"
                :ui="{ label: 'text-sm font-semibold text-neutral-900 dark:text-white', base: 'cursor-pointer' }"
                @update:model-value="toggleParent(parent.id)"
              />
              <UCheckbox
                v-else
                :model-value="modelValue.includes(parent.id)"
                :value="parent.id"
                :label="parent.name[locale]"
                :ui="{ label: 'text-sm font-semibold text-neutral-900 dark:text-white', base: 'cursor-pointer' }"
                @update:model-value="(checked) => toggleSelection(parent.id, Boolean(checked))"
              />
              <button
                v-if="parent.children?.length"
                name="toggle button"
                aria-label="toggle button"
                class="p-1 text-neutral-400 hover:text-primary-500 transition-colors"
                @click="toggleParent(parent.id)"
              >
                <UIcon
                  name="i-heroicons-chevron-down-20-solid"
                  class="w-5 h-5 transition-transform duration-200"
                  :class="{ 'rotate-180': openParents.includes(parent.id) }"
                />
              </button>
            </div>

            <UCollapsible
              v-if="parent.children?.length"
              :open="openParents.includes(parent.id)"
            >
              <template #content>
                <div class="pl-6 space-y-2 mt-1 border-l ml-2 border-gray-100 dark:border-gray-700">
                  <UCheckbox
                    v-for="child in parent.children"
                    :key="child.id"
                    :model-value="modelValue.includes(child.id)"
                    :value="child.id"
                    :label="child.name[locale]"
                    :ui="{ label: 'text-sm text-neutral-600 dark:text-neutral-400', base: 'cursor-pointer' }"
                    @update:model-value="(checked) => toggleSelection(child.id, Boolean(checked))"
                  />
                </div>
              </template>
            </UCollapsible>
          </div>
        </template>
      </div>
    </div>
    <!-- BRANDS -->
    <div class="">
      <h3 class="font-bold text-base mb-4 dark:text-white">
        {{ $t('filters.brands') }}
      </h3>
      <UCheckboxGroup
        v-model="selectedBrands"
        :items="options?.brands?.length ? options.brands : commonStore.brands"
        value-key="id"
        label-key="name"
        :ui="{
          wrapper: 'items-center',
          label: 'text-sm text-neutral-600 dark:text-neutral-400 font-normal',
          base: 'cursor-pointer w-4 h-4 rounded text-primary-500 focus:ring-primary-500'
        }"
      />
    </div>
    <!-- PRICE -->
    <div>
      <h3 class="font-bold text-base mb-4 dark:text-white">
        {{ $t('filters.price') }}
      </h3>
      <div class="flex items-center gap-2">
        <UInput
          v-model="priceMin"
          type="number"
          :placeholder="$t('filters.price_min')"
          size="sm"
          :ui="{ icon: { trailing: { pointer: '' } } }"
        />
        <span class="text-neutral-400">-</span>
        <UInput
          v-model="priceMax"
          type="number"
          :placeholder="$t('filters.price_max')"
          size="sm"
        />
      </div>
    </div>
  </div>
</template>
