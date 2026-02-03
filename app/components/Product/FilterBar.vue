<script setup lang="ts">
import type { IFilterOptions } from '~/types/product.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

const props = defineProps<{
  categoryId: number | null
  options: IFilterOptions | null
  initialBrands?: number[]
  initialAttributes?: number[]
  initialPrice?: { min: number | null, max: number | null }
  initialSort?: string
}>()

const emit = defineEmits<{
  'update:categoryId': [id: number | null]
  'filter:brands': [brands: number[]]
  'filter:price': [price: { min: number | null, max: number | null }]
  'filter:attributes': [attributes: number[]]
  'filter:sort': [sort: string]
}>()

const commonStore = useCommonStore()
const router = useRouter()
const route = useRoute()

const { locale, t } = useI18n()

// Filters Data
// Active State (Horizontal Bar)
const selectedBrands = ref<number[]>(props.initialBrands || [])
const selectedAttributes = ref<number[]>(props.initialAttributes || []) // item_ids
const priceMin = ref<number | null>(props.initialPrice?.min || null)
const priceMax = ref<number | null>(props.initialPrice?.max || null)
const selectedSort = ref(props.initialSort || 'popular')

// Drawer State (Buffered)
const drawerBrands = ref<number[]>([])
const drawerAttributes = ref<number[]>([])
const drawerPriceMin = ref<number | null>(null)
const drawerPriceMax = ref<number | null>(null)

const isDrawerOpen = defineModel<boolean>('open', { default: false })

const sortLabels = computed(() => (
  { popular: t('filters.popular'),
    price_asc: t('filters.price_low_to_high'),
    price_desc: t('filters.price_high_to_low'),
    newest: t('filters.newest') }
))

// Sync Active -> Drawer when opening
watch(isDrawerOpen, (isOpen) => {
  if (isOpen) {
    drawerBrands.value = [...selectedBrands.value]
    drawerAttributes.value = [...selectedAttributes.value]
    drawerPriceMin.value = priceMin.value
    drawerPriceMax.value = priceMax.value
  }
})

// Sync Drawer -> Active (Apply)
const applyDrawerFilters = () => {
  selectedBrands.value = [...drawerBrands.value]
  selectedAttributes.value = [...drawerAttributes.value]
  priceMin.value = drawerPriceMin.value
  priceMax.value = drawerPriceMax.value

  // Triggers watchers below
  isDrawerOpen.value = false
}

// Watchers to Emit changes from Active State
watch(selectedBrands, val => emit('filter:brands', val), { deep: true })
watch(selectedAttributes, val => emit('filter:attributes', val), { deep: true })
watch(selectedSort, val => emit('filter:sort', val))
watch([priceMin, priceMax], () => {
  emit('filter:price', { min: priceMin.value, max: priceMax.value })
})

// Watch props to update active state
watch(() => props.initialBrands, (val) => { if (val) selectedBrands.value = val })
watch(() => props.initialAttributes, (val) => { if (val) selectedAttributes.value = val })
watch(() => props.initialPrice, (val) => {
  if (val) { priceMin.value = val.min; priceMax.value = val.max }
})
watch(() => props.initialSort, (val) => { if (val) selectedSort.value = val })

// Price helper
const appliedPrice = computed(() => {
  if (priceMin.value || priceMax.value) {
    return true
  }
  return false
})

const clearFilters = () => {
  selectedBrands.value = []
  selectedAttributes.value = []
  priceMin.value = null
  priceMax.value = null
  // watchers will emit
}

const selectCategory = (categorySlug: string) => {
  if (route.params.category !== categorySlug) {
    router.push({
      params: { ...route.params, category: categorySlug },
      query: { ...route.query } // preserve query params if needed
    })
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 pt-3 md:py-4 overflow-x-auto no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
    <!-- Sort -->
    <!-- Sort -->
    <UPopover :ui="{ content: 'rounded-[16px]' }">
      <UButton
        class="rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2 "
        :class="selectedSort !== 'popular' ? 'bg-[#010101] text-white hover:bg-neutral-900' : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'"
      >
        <UIcon
          name="i-heroicons-arrows-up-down"
          class="w-5 h-5"
        />
        <p class="w-max">
          {{ selectedSort === 'popular' ? $t('filters.sort_by_price') : sortLabels[selectedSort] }}
        </p>
      </UButton>
      <template #content>
        <div class="p-4 w-60">
          <!-- Sort Options -->
          <URadioGroup
            v-model="selectedSort"
            :items="[
              { value: 'popular', label: $t('filters.popular') },
              { value: 'price_asc', label: $t('filters.price_low_to_high') },
              { value: 'price_desc', label: $t('filters.price_high_to_low') },
              { value: 'newest', label: $t('filters.newest') }
            ]"
            :ui="{ fieldset: 'gap-y-3' }"
          />
        </div>
      </template>
    </UPopover>

    <!-- Filter Button -->
    <UButton
      icon="i-heroicons-adjustments-horizontal"
      :label="$t('filters.filter')"
      class="max-md:hidden rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 border-none shadow-none"
      @click="isDrawerOpen = true"
    />

    <!-- Clothes type (Categories) -->
    <!-- Clothes type (Categories) -->
    <UPopover
      v-if="options?.categories?.length"
      :ui="{ content: 'rounded-[16px]' }"
    >
      <UButton
        :label="$t('filters.clothes_type')"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-[12px] px-4 py-1 md:py-2 text-base z-10 leading-6 font-medium border-none shadow-none"
        :class="categoryId ? 'bg-[#010101] text-white hover:bg-neutral-900' : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'"
      />
      <template #content>
        <div class="p-4 w-64 max-h-80 overflow-y-auto">
          <div class="space-y-1">
            <button
              v-for="cat in options.categories"
              :key="cat.id"
              class="block w-full text-left text-base leading-6 py-1 px-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-[#010101] dark:text-white"
              :class="{ 'font-bold': categoryId === cat.id }"
              @click="selectCategory(cat.slug)"
            >
              {{ cat.name[locale] }}
            </button>
          </div>
        </div>
      </template>
    </UPopover>

    <!-- Price -->
    <!-- Price -->
    <UPopover :ui="{ content: 'rounded-[16px]' }">
      <UButton
        color="neutral"
        :label="$t('filters.price')"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none"
        :class="appliedPrice ? 'bg-[#010101] text-white hover:bg-neutral-900' : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'"
      />
      <template #content="{ close }">
        <div class="p-4 w-72">
          <div class="flex items-center gap-2 mb-4">
            <UInput
              v-model="priceMin"
              type="number"
              :placeholder="$t('filters.min')"
              class="w-full"
              size="md"
              :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
            />
            <span class="text-neutral-400">-</span>
            <UInput
              v-model="priceMax"
              type="number"
              :placeholder="$t('filters.max')"
              class="w-full"
              size="md"
              :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
            />
          </div>
          <UButton
            block
            :label="$t('filters.apply')"
            class="rounded-xl bg-black text-white hover:bg-neutral-900"
            @click="() => { /* emit is handled by watcher on priceMin/Max change */ close() }"
          />
        </div>
      </template>
    </UPopover>

    <!-- Dynamic Attributes (Size, Color, Season, etc.) -->
    <template v-if="options?.attributes">
      <!-- Dynamic Attributes (Size, Color, Season, etc.) -->
      <template v-if="options?.attributes?.length">
        <UPopover
          v-for="attr in options.attributes"
          :key="attr.id"
          :ui="{ content: 'rounded-[16px]' }"
        >
          <UButton
            color="neutral"
            :label="attr.name[locale]"
            trailing-icon="i-heroicons-chevron-down-20-solid"
            class="rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none text-capitalize"
            :class="attr.items.some(item => selectedAttributes.includes(item.id)) ? 'bg-[#010101] text-white hover:bg-neutral-900' : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'"
          />
          <template #content>
            <div class="p-4 w-64 max-h-64 overflow-y-auto">
              <UCheckboxGroup
                v-model="selectedAttributes"
                :items="attr.items"
                value-key="id"
                :ui="{ fieldset: 'gap-y-2', label: 'text-base leading-6 text-[#010101] dark:text-white', item: 'items-center' }"
              >
                <template #label="{ item }">
                  <!-- Color -->
                  <div
                    v-if="item.color || attr.slug?.includes('color')"
                    class="flex items-center gap-2"
                  >
                    <div
                      class="w-5 h-5 rounded-full border border-gray-200"
                      :style="{ backgroundColor: item.color || '#ccc' }"
                    />
                    {{ item.name[locale] }}
                  </div>
                  <!-- Standard -->
                  <div v-else>
                    {{ item.name[locale] }}
                  </div>
                </template>
              </UCheckboxGroup>
            </div>
          </template>
        </UPopover>
      </template>
    </template>

    <!-- Fallback if no options loaded yet (standard placeholders from mockup) -->
    <!-- Fallback if no options loaded yet (standard placeholders from mockup) -->
    <template v-else-if="!options">
      <UButton
        v-for="label in ['Size', 'Color', 'Season']"
        :key="label"
        color="neutral"
        :label="label"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium text-[#010101] bg-neutral-100 hover:bg-neutral-200 border-none shadow-none"
      />
    </template>

    <!-- Brand -->
    <!-- Brand -->
    <UPopover
      v-if="options?.brands?.length"
      :ui="{ content: 'rounded-[16px]' }"
    >
      <UButton
        :label="$t('filters.brands')"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none"
        :class="selectedBrands.length > 0 ? 'bg-[#010101] text-white hover:bg-neutral-900' : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'"
      />
      <template #content>
        <div class="p-4 w-64 max-h-64 overflow-y-auto">
          <UCheckboxGroup
            v-model="selectedBrands"
            :items="options.brands"
            value-key="id"
            :ui="{ fieldset: 'gap-y-2', label: 'text-base leading-6 text-[#010101] dark:text-white', item: 'items-center' }"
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

    <!-- Clear Filter -->
    <UButton
      v-if="selectedBrands.length || appliedPrice"
      color="neutral"
      :label="$t('filters.clear_filter')"
      class="rounded-lg ml-auto bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 border-none shadow-none"
      @click="clearFilters"
    />

    <UDrawer
      v-model:open="isDrawerOpen"
      :direction="isSmaller ? 'bottom' : 'right'"
      :handle="isSmaller"
      :ui="{
        content: 'md:max-w-[400px] w-full h-full flex flex-col',
        container: 'p-0 m-0 h-full gap-2',
        header: 'bg-white rounded-b-[24px] p-4 sm:p-6 ',
        body: 'flex-1 grow overflow-y-auto bg-muted py-2',
        footer: 'bg-white rounded-t-[24px] p-4 sm:p-6',
        overlay: 'bg-black/50'

      }"
    >
      <template #header>
        <div class="flex items-center justify-between w-full">
          <h2 class="text-lg font-bold text-neutral-900 dark:text-white">
            {{ $t('filters.filter') }}
          </h2>
          <UButton
            v-if="!isSmaller"
            color="neutral"
            variant="ghost"
            icon="i-heroicons-x-mark-20-solid"
            class="rounded-full"
            @click="isDrawerOpen = false"
          />
        </div>
      </template>

      <template #body>
        <div class="space-y-2">
          <!-- Price -->
          <div class="rounded-[24px] bg-white p-4 sm:p-6">
            <h3 class="text-xl font-semibold mb-3 text-neutral-900 dark:text-white">
              {{ $t('filters.price_range') }}
            </h3>
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="text-xs text-neutral-500">{{ $t('filters.from') }}</label>
                <UInput
                  v-model="drawerPriceMin"
                  type="number"
                  placeholder="0"
                  class="w-full"
                  size="md"
                  :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
                >
                  <template #trailing>
                    <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                  </template>
                </UInput>
              </div>
              <div class="space-y-1">
                <label class="text-xs text-neutral-500">{{ $t('filters.to') }}</label>
                <UInput
                  v-model="drawerPriceMax"
                  type="number"
                  placeholder="0"
                  class="w-full"
                  size="md"
                  :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
                >
                  <template #trailing>
                    <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                  </template>
                </UInput>
              </div>
            </div>
          </div>

          <!-- Categories -->
          <div
            v-if="options?.categories?.length"
            class="rounded-[24px] bg-white p-4 sm:p-6"
          >
            <h3 class="text-xl font-semibold mb-3 text-neutral-900 dark:text-white">
              {{ $t('filters.categories') }}
            </h3>
            <div class="space-y-1">
              <template
                v-for="cat in options.categories"
                :key="cat.id"
              >
                <template v-if="cat.children && cat.children.length">
                  <button
                    v-for="sub in cat.children"
                    :key="sub.id"
                    class="block w-full text-left text-sm py-1 md:py-2 px-1 rounded hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors"
                    :class="{ 'font-semibold text-primary-500': categoryId === sub.id, 'text-neutral-600 dark:text-neutral-400': categoryId !== sub.id }"
                    @click="selectCategory(sub.slug)"
                  >
                    {{ sub.name[locale] }}
                  </button>
                </template>
                <template v-else>
                  <button
                    class="block w-full text-left text-sm py-1 md:py-2 px-1 rounded hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors"
                    :class="{ 'font-semibold text-primary-500': categoryId === cat.id, 'text-neutral-600 dark:text-neutral-400': categoryId !== cat.id }"
                    @click="selectCategory(cat.slug)"
                  >
                    {{ cat.name[locale] }}
                  </button>
                </template>
              </template>
            </div>
          </div>

          <!-- Dynamic Attributes (Color, Size, etc) -->
          <template
            v-if="options?.attributes?.length"
          >
            <div
              v-for="attr in options.attributes"
              :key="attr.id"
              class="rounded-[24px] bg-white p-4 sm:p-6"
            >
              <h3 class="text-xl font-semibold mb-3 text-neutral-900 dark:text-white capitalize">
                {{ attr.name[locale] }}
              </h3>

              <!-- Color Swatches -->

              <div
                v-if="attr.slug?.includes('color') || attr.name.en?.toLowerCase() === 'color' || attr.name.uz?.toLowerCase() === 'rang' || attr.name.ru?.toLowerCase() === 'цвет'"
                class="flex flex-wrap gap-2"
              >
                <UCheckboxGroup
                  v-model="drawerAttributes"
                  :items="attr.items"
                  value-key="id"
                  :ui="{ fieldset: 'gap-y-5', label: 'text-base', item: 'items-center' }"
                >
                  <template #label="{ item }">
                    <div class="flex items-center gap-1">
                      <div
                        class="w-5 h-5 rounded-full"
                        :style="{ backgroundColor: item.color || undefined }"
                      />
                      {{ item.name[locale] }}
                    </div>
                  </template>
                </UCheckboxGroup>
              </div>

              <!-- Other Attributes (e.g. Size/O'lcham) -->
              <div
                v-else
                class="space-y-2"
              >
                <UCheckboxGroup
                  v-model="drawerAttributes"
                  :items="attr.items"
                  value-key="id"
                  :ui="{ fieldset: 'gap-y-5', label: 'text-base' }"
                >
                  <template #label="{ item }">
                    {{ item.name[locale] }}
                  </template>
                </UCheckboxGroup>
              </div>
            </div>
          </template>

          <!-- Brands -->
          <div
            v-if="options?.brands?.length"
            class="rounded-[24px] bg-white p-4 sm:p-6"
          >
            <h3 class="text-xl font-semibold mb-3 text-neutral-900 dark:text-white">
              {{ $t('filters.brands') }}
            </h3>
            <div class="space-y-2">
              <!-- Image shows simple list with checkboxes -->
              <UCheckboxGroup
                v-model="drawerBrands"
                :items="options.brands"
                value-key="id"
                :ui="{ fieldset: 'gap-y-5', label: 'text-base', item: 'items-center' }"
              >
                <template #label="{ item }">
                  <div class="flex items-center gap-2">
                    <img
                      :src="item.image"
                      class="w-auto h-6 object-contain"
                      alt="brand_image"
                    >
                    <span class="text-sm font-medium text-neutral-700 dark:text-neutral-200">{{ item.name }}</span>
                  </div>
                </template>
              </UCheckboxGroup>
            </div>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex flex-col gap-3 w-full">
          <UButton
            block
            color="neutral"
            size="xl"
            :label="$t('filters.show')"
            class="rounded-xl font-bold bg-black text-white hover:bg-neutral-900 border-none"
            @click="applyDrawerFilters"
          />
          <UButton
            block
            color="neutral"
            variant="solid"
            size="xl"
            :label="$t('filters.clear_filter')"
            class="rounded-xl font-bold bg-gray-100 text-neutral-900 hover:bg-gray-200 dark:bg-neutral-800 dark:text-white border-none shadow-none"
            @click="clearFilters"
          />
        </div>
      </template>
    </UDrawer>
  </div>
</template>
