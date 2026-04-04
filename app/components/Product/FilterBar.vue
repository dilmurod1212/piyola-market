<script setup lang="ts">
import type { IFilterOptions } from '~/types/product.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import FilterAttributeButton from '~/components/Product/FilterAttributeButton.vue'
import FilterCategoryButton from '~/components/Product/FilterCategoryButton.vue'
import FilterBrandsButton from '~/components/Product/FilterBrandsButton.vue'
import FilterPriceButton from '~/components/Product/FilterPriceButton.vue'
import FilterDrawerSection from '~/components/Product/FilterDrawerSection.vue'
import FilterSortButton from '~/components/Product/FilterSortButton.vue'

const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smallerOrEqual('md')

const props = defineProps<{
  categoryId: number | null
  options: IFilterOptions | null
  initialBrands?: number[]
  initialAttributes?: number[]
  initialPrice?: { min: number | null, max: number | null }
  initialSort?: string
  productType: string
}>()

const emit = defineEmits<{
  'update:categoryId': [id: number | null]
  'filter:brands': [brands: number[]]
  'filter:price': [price: { min: number | null, max: number | null }]
  'filter:attributes': [attributes: number[]]
  'filter:sort': [sort: string]
}>()

const router = useRouter()
const route = useRoute()
const { locale, t } = useI18n()

// ===================
// STATE
// ===================
const selectedBrands = ref<number[]>(props.initialBrands || [])
const selectedAttributes = ref<number[]>(props.initialAttributes || [])
const priceMin = ref<number | null>(props.initialPrice?.min || null)
const priceMax = ref<number | null>(props.initialPrice?.max || null)
const selectedSort = ref(props.initialSort || 'popular')

// Desktop full drawer
const isFullDrawerOpen = defineModel<boolean>('open', { default: false })
const drawerBrands = ref<number[]>([])
const drawerAttributes = ref<number[]>([])
const drawerPriceMin = ref<number | null>(null)
const drawerPriceMax = ref<number | null>(null)

// Mobile single filter drawer
const isMobileDrawerOpen = ref(false)
const mobileDrawerType = ref<'sort' | 'price' | 'category' | 'brands' | 'attribute'>('sort')
const mobileDrawerAttribute = ref<any>(null)
const mobileDrawerTitle = ref('')

// Mobile drawer temp values
const tempSelectedItems = ref<number[]>([])
const tempPriceMin = ref<number | null | string>(null)
const tempPriceMax = ref<number | null | string>(null)
const tempSort = ref('popular')
const hasActive = defineModel<boolean>('active', { default: false })

// ===================
// COMPUTED
// ===================
const sortLabels = computed(() => ({
  popular: t('filters.popular'),
  price_asc: t('filters.price_low_to_high'),
  price_desc: t('filters.price_high_to_low'),
  newest: t('filters.newest')
}))

const sortOptions = computed(() => [
  { value: 'popular', label: t('filters.popular') },
  { value: 'price_asc', label: t('filters.price_low_to_high') },
  { value: 'price_desc', label: t('filters.price_high_to_low') },
  { value: 'newest', label: t('filters.newest') }
])

const appliedPrice = computed(() => !!(priceMin.value || priceMax.value))

const hasAnySelection = computed(() => {
  if (mobileDrawerType.value === 'sort') return tempSort.value !== 'popular'
  if (mobileDrawerType.value === 'price') return !!(tempPriceMin.value || tempPriceMax.value)
  return tempSelectedItems.value.length > 0
})

const hasActiveFilters = computed(() => {
  return selectedBrands.value.length > 0 || appliedPrice.value || selectedAttributes.value.length > 0
})

// ===================
// HELPERS
// ===================
const hasSelectedInAttribute = (attribute: any) => {
  return attribute.items.some((item: any) => selectedAttributes.value.includes(item.id))
}

const isColorAttribute = (attr: any) => {
  return attr.slug?.includes('color')
    || attr.name.en?.toLowerCase() === 'color'
    || attr.name.uz?.toLowerCase() === 'rang'
    || attr.name.ru?.toLowerCase() === 'цвет'
}

const getButtonClass = (isActive: boolean) => {
  return isActive
    ? 'bg-[#010101] text-white hover:bg-neutral-900'
    : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'
}

// ===================
// MOBILE DRAWER METHODS
// ===================
const openMobileDrawer = (type: typeof mobileDrawerType.value, attribute?: any) => {
  mobileDrawerType.value = type
  mobileDrawerAttribute.value = attribute || null

  switch (type) {
    case 'sort':
      mobileDrawerTitle.value = t('filters.sort_by_price')
      tempSort.value = selectedSort.value
      break
    case 'price':
      mobileDrawerTitle.value = t('filters.price')
      tempPriceMin.value = priceMin.value
      tempPriceMax.value = priceMax.value
      break
    case 'category':
      mobileDrawerTitle.value = t('filters.clothes_type', { product: props.productType })
      break
    case 'brands':
      mobileDrawerTitle.value = t('filters.brands')
      tempSelectedItems.value = [...selectedBrands.value]
      break
    case 'attribute':
      if (attribute) {
        mobileDrawerTitle.value = attribute.name[locale.value]
        tempSelectedItems.value = selectedAttributes.value.filter(id =>
          attribute.items.some((item: any) => item.id === id)
        )
      }
      break
  }

  isMobileDrawerOpen.value = true
}

const applyMobileDrawer = () => {
  switch (mobileDrawerType.value) {
    case 'sort':
      selectedSort.value = tempSort.value
      break
    case 'price':
      priceMin.value = parseAmount(tempPriceMin.value)
      priceMax.value = parseAmount(tempPriceMax.value)
      break
    case 'brands':
      selectedBrands.value = [...tempSelectedItems.value]
      break
    case 'attribute':
      if (mobileDrawerAttribute.value) {
        const attrItemIds = mobileDrawerAttribute.value.items.map((i: any) => i.id)
        const otherSelected = selectedAttributes.value.filter(id => !attrItemIds.includes(id))
        selectedAttributes.value = [...otherSelected, ...tempSelectedItems.value]
      }
      break
  }
  isMobileDrawerOpen.value = false
}

const clearMobileDrawer = () => {
  switch (mobileDrawerType.value) {
    case 'sort':
      tempSort.value = 'popular'
      break
    case 'price':
      tempPriceMin.value = null
      tempPriceMax.value = null
      break
    default:
      tempSelectedItems.value = []
  }
}

// ===================
// FULL DRAWER METHODS
// ===================
const applyFullDrawerFilters = () => {
  selectedBrands.value = [...drawerBrands.value]
  selectedAttributes.value = [...drawerAttributes.value]
  priceMin.value = parseAmount(drawerPriceMin.value)
  priceMax.value = parseAmount(drawerPriceMax.value)
  isFullDrawerOpen.value = false
}

const clearFilters = () => {
  selectedBrands.value = []
  selectedAttributes.value = []
  priceMin.value = null
  priceMax.value = null
  drawerPriceMin.value = null
  drawerPriceMax.value = null
  // isFullDrawerOpen.value = false
}

const selectCategory = (categorySlug: string) => {
  if (route.params.category !== categorySlug) {
    router.push({
      params: { ...route.params, category: categorySlug },
      query: { ...route.query }
    })
  }
  isMobileDrawerOpen.value = false
}

// ===================
// WATCHERS
// ===================
watch(isFullDrawerOpen, (isOpen) => {
  if (isOpen) {
    drawerBrands.value = [...selectedBrands.value]
    drawerAttributes.value = [...selectedAttributes.value]
    drawerPriceMin.value = formatAmountInput(priceMin.value)
    drawerPriceMax.value = formatAmountInput(priceMax.value)
  }
})

watch(selectedBrands, val => emit('filter:brands', val), { deep: true })
watch(selectedAttributes, val => emit('filter:attributes', val), { deep: true })
watch(selectedSort, val => emit('filter:sort', val))
watch(() => [priceMin.value, priceMax.value], ([min, max]) => {
  emit('filter:price', { min, max })
})

watch(() => props.initialBrands, (val) => { if (val) selectedBrands.value = val })
watch(() => props.initialAttributes, (val) => { if (val) selectedAttributes.value = val })
watch(() => props.initialPrice, (val) => {
  if (val) {
    priceMin.value = val.min
    priceMax.value = val.max
  }
}, { once: true })
watch(() => props.initialSort, (val) => { if (val) selectedSort.value = val })

watch(() => [tempPriceMin.value, tempPriceMax.value], ([min, max]) => {
  if (min)
    tempPriceMin.value = formatAmountInput(min)
  if (max)
    tempPriceMax.value = formatAmountInput(max)
}, { flush: 'sync' })
watch(() => [drawerPriceMin.value, drawerPriceMax.value], ([min, max]) => {
  if (min)
    drawerPriceMin.value = formatAmountInput(min)
  if (max)
    drawerPriceMax.value = formatAmountInput(max)
}, { flush: 'sync' })

// -----------

const handleApplyPrice = (min, max) => {
  priceMin.value = min
  priceMax.value = max
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 pt-3 md:py-4 overflow-x-auto no-scrollbar">
    <!-- =================== -->
    <!-- SORT BUTTON -->
    <!-- =================== -->
    <FilterSortButton
      v-model="selectedSort"
      :is-mobile="isMobile"
      :sort-labels="sortLabels"
      :sort-options="sortOptions"
      @open-mobile="openMobileDrawer('sort')"
    />

    <!-- =================== -->
    <!-- FILTER BUTTON (Desktop) -->
    <!-- =================== -->
    <UButton
      icon="i-heroicons-adjustments-horizontal"
      :label="$t('filters.filter')"
      variant="soft"
      class="max-md:hidden rounded-[12px] bg-secondary-300 px-4  md:py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2"
      @click="isFullDrawerOpen = true"
    />

    <!-- =================== -->
    <!-- CATEGORY BUTTON -->
    <!-- =================== -->
    <FilterCategoryButton
      v-if="options?.categories?.length"
      :type="productType"
      :categories="options.categories"
      :category-id="categoryId"
      :is-mobile="isMobile"
      :locale="locale"
      @select="selectCategory"
      @open-mobile="openMobileDrawer('category')"
    />

    <!-- =================== -->
    <!-- PRICE BUTTON -->
    <!-- =================== -->
    <FilterPriceButton
      :min="priceMin"
      :max="priceMax"
      :is-mobile="isMobile"
      :is-active="appliedPrice"
      @apply="(min, max) => handleApplyPrice(min, max)"
      @open-mobile="openMobileDrawer('price')"
    />

    <!-- =================== -->
    <!-- ATTRIBUTES BUTTONS -->
    <!-- =================== -->
    <template v-if="options?.attributes?.length">
      <FilterAttributeButton
        v-for="attr in options.attributes"
        :key="attr.id"
        :attribute="attr"
        :selected-attributes="selectedAttributes"
        :is-mobile="isMobile"
        :locale="locale"
        @update:selected="selectedAttributes = $event"
        @open-mobile="openMobileDrawer('attribute', attr)"
      />
    </template>

    <!-- Fallback skeleton -->
    <template v-else-if="!options">
      <UButton
        v-for="label in [t('product.size'), t('product.color')]"
        :key="label"
        :label="label"
        trailing-icon="i-heroicons-chevron-down-20-solid"
        class="rounded-[12px] bg-secondary-300 px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none"
        variant="soft"
      />
    </template>

    <!-- =================== -->
    <!-- BRANDS BUTTON -->
    <!-- =================== -->
    <FilterBrandsButton
      v-if="options?.brands?.length"
      v-model="selectedBrands"
      :brands="options.brands"
      :is-mobile="isMobile"
      @open-mobile="openMobileDrawer('brands')"
    />

    <!-- =================== -->
    <!-- CLEAR BUTTON -->
    <!-- =================== -->
    <UButton
      v-if="hasActiveFilters"
      :label="$t('filters.clear_filter')"
      class="rounded-[12px] px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2 ml-auto"
      color="error"
      @click="clearFilters"
    />

    <!-- =================== -->
    <!-- MOBILE FILTER DRAWER -->
    <!-- =================== -->
    <UDrawer
      v-model:open="isMobileDrawerOpen"
      direction="bottom"
      :handle="true"
    >
      <template #content>
        <UContainer class="max-h-[70vh] min-h-[50dvh] py-4 sm:p-6 flex flex-col gap-4">
          <div class="flex flex-col items-center w-full">
            <h2 class="text-xl font-semibold text-neutral-900 dark:text-white w-full text-left">
              {{ mobileDrawerTitle }}
            </h2>
          </div>
          <div class="grow">
            <!-- Sort -->
            <div
              v-if="mobileDrawerType === 'sort'"
              class="space-y-1"
            >
              <URadioGroup
                v-model="tempSort"
                :items="sortOptions"
                :ui="{ fieldset: 'gap-y-4', label: 'text-base text-neutral-900 dark:text-white' }"
              />
            </div>

            <!-- Price -->
            <div
              v-else-if="mobileDrawerType === 'price'"
              class="space-y-4"
            >
              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-xs text-neutral-500">{{ $t('filters.from') }}</label>
                  <UInput
                    v-model="tempPriceMin"
                    placeholder="0"
                    size="xl"
                    :ui="{ base: 'bg-gray-100 border-none ring-0 focus:ring-0 rounded-xl' }"
                  >
                    <template #trailing>
                      <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                    </template>
                  </UInput>
                </div>
                <div class="flex flex-col gap-1">
                  <label class="text-xs text-neutral-500">{{ $t('filters.to') }}</label>
                  <UInput
                    v-model="tempPriceMax"
                    placeholder="0"
                    size="xl"
                    :ui="{ base: 'bg-gray-100 border-none ring-0 focus:ring-0 rounded-xl' }"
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
              v-else-if="mobileDrawerType === 'category'"
              class="space-y-1"
            >
              <button
                v-for="cat in options?.categories"
                :key="cat.id"
                :name="cat.name[locale]"
                :aria-label="cat.name[locale]"
                class="block w-full text-left text-base py-3 px-2 rounded-xl hover:bg-gray-50 transition-colors"
                :class="categoryId === cat.id ? 'font-semibold text-primary-500 bg-gray-50' : 'text-neutral-700'"
                @click="selectCategory(cat.slug)"
              >
                {{ cat.name[locale] }}
              </button>
            </div>

            <!-- Brands -->
            <div
              v-else-if="mobileDrawerType === 'brands'"
              class="space-y-1"
            >
              <UCheckboxGroup
                v-model="tempSelectedItems"
                :items="options?.brands || []"
                value-key="id"
                :ui="{ fieldset: 'gap-y-4', label: 'text-base', item: 'items-center' }"
              >
                <template #label="{ item }">
                  <div class="flex items-center gap-2">
                    <img
                      v-if="item.image"
                      :src="item.image"
                      class="w-6 h-6 object-contain"
                      :alt="item.name"
                    >
                    <span class="text-neutral-900 dark:text-white">{{ item.name }}</span>
                  </div>
                </template>
              </UCheckboxGroup>
            </div>

            <!-- Attribute -->
            <div
              v-else-if="mobileDrawerType === 'attribute' && mobileDrawerAttribute"
              class="space-y-1"
            >
              <UCheckboxGroup
                v-model="tempSelectedItems"
                :items="mobileDrawerAttribute.items"
                value-key="id"
                :ui="{ fieldset: 'gap-y-4', label: 'text-base', item: 'items-center' }"
              >
                <template #label="{ item }">
                  <div
                    v-if="isColorAttribute(mobileDrawerAttribute)"
                    class="flex items-center gap-2"
                  >
                    <div
                      class="w-5 h-5 rounded-full border border-gray-200"
                      :style="{ backgroundColor: item.color || '#ccc' }"
                    />
                    <span class="text-neutral-900 dark:text-white">{{ item.name[locale] }}</span>
                  </div>
                  <span
                    v-else
                    class="text-neutral-900 dark:text-white"
                  >{{ item.name[locale] }}</span>
                </template>
              </UCheckboxGroup>
            </div>
          </div>
          <div>
            <!-- Single button -->
            <AppButton
              v-if="!hasAnySelection"
              block
              :label="$t('filters.show')"
              color="black"
              @click="applyMobileDrawer"
            />

            <!-- Two buttons -->
            <div
              v-else
              class="flex gap-3 w-full"
            >
              <AppButton
                class="flex-1"
                color="gray"
                :label="$t('common.clear')"
                @click="clearMobileDrawer"
              />
              <AppButton
                class="flex-1"
                color="black"
                :label="$t('filters.show')"
                @click="applyMobileDrawer"
              />
            </div>
          </div>
        </UContainer>
      </template>
    </UDrawer>

    <!-- =================== -->
    <!-- FULL FILTER DRAWER (Desktop) -->
    <!-- =================== -->
    <UDrawer
      v-model:open="isFullDrawerOpen"
      :direction="isMobile ? 'bottom' : 'right'"
      :handle="isMobile"
    >
      <template #content>
        <div
          class="md:max-w-100 flex flex-col gap-2 bg-muted"
          :class="{ 'max-h-[85vh] min-h-[50dvh]': isMobile }"
        >
          <div class="flex p-4 sm:p-6 flex-col items-center w-full bg-white">
            <div class="flex items-center justify-between w-full">
              <h2 class="text-lg font-semibold text-neutral-900 ">
                {{ $t('filters.filter') }}
              </h2>
              <UButton
                v-if="!isMobile"
                variant="ghost"
                icon="i-heroicons-x-mark-20-solid"
                class="rounded-full"
                @click="isFullDrawerOpen = false"
              />
            </div>
          </div>
          <div class="grow space-y-2 overflow-y-auto">
            <!-- Price Section -->
            <FilterDrawerSection :title="$t('filters.price_range')">
              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-xs text-neutral-500">{{ $t('filters.from') }}</label>
                  <UInput
                    v-model="drawerPriceMin"
                    placeholder="0"
                    size="xl"
                    :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
                  >
                    <template #trailing>
                      <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                    </template>
                  </UInput>
                </div>
                <div class="flex flex-col gap-1">
                  <label class="text-xs text-neutral-500">{{ $t('filters.to') }}</label>
                  <UInput
                    v-model="drawerPriceMax"
                    placeholder="0"
                    size="xl"
                    :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
                  >
                    <template #trailing>
                      <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                    </template>
                  </UInput>
                </div>
              </div>
            </FilterDrawerSection>

            <!-- Categories Section -->
            <FilterDrawerSection
              v-if="options?.categories?.length"
              :title="$t('filters.categories')"
            >
              <div class="space-y-1">
                <template
                  v-for="cat in options.categories"
                  :key="cat.id"
                >
                  <template v-if="cat.children?.length">
                    <button
                      v-for="sub in cat.children"
                      :key="sub.id"
                      :name="sub.name[locale]"
                      :aria-label="cat.name[locale]"
                      class="block w-full text-left text-sm py-2 px-1 rounded hover:bg-gray-50 transition-colors"
                      :class="categoryId === sub.id ? 'font-semibold text-primary-500' : 'text-neutral-600'"
                      @click="selectCategory(sub.slug)"
                    >
                      {{ sub.name[locale] }}
                    </button>
                  </template>
                  <button
                    v-else
                    :name="cat.name[locale]"
                    :aria-label="cat.name[locale]"
                    class="block w-full text-left text-sm py-2 px-1 rounded hover:bg-gray-50 transition-colors"
                    :class="categoryId === cat.id ? 'font-semibold text-primary-500' : 'text-neutral-600'"
                    @click="selectCategory(cat.slug)"
                  >
                    {{ cat.name[locale] }}
                  </button>
                </template>
              </div>
            </FilterDrawerSection>

            <!-- Attributes Sections -->
            <FilterDrawerSection
              v-for="attr in options?.attributes"
              :key="attr.id"
              :title="attr.name[locale]"
              class="capitalize"
            >
              <UCheckboxGroup
                v-model="drawerAttributes"
                :items="attr.items"
                value-key="id"
                :ui="{ fieldset: 'gap-y-5', label: 'text-base', item: 'items-center' }"
              >
                <template #label="{ item }">
                  <div
                    v-if="isColorAttribute(attr)"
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
            </FilterDrawerSection>

            <!-- Brands Section -->
            <FilterDrawerSection
              v-if="options?.brands?.length"
              :title="$t('filters.brands')"
            >
              <UCheckboxGroup
                v-model="drawerBrands"
                :items="options.brands"
                value-key="id"
                :ui="{ fieldset: 'gap-y-5', label: 'text-base', item: 'items-center' }"
              >
                <template #label="{ item }">
                  <div class="flex items-center gap-2">
                    <img
                      v-if="item.image"
                      :src="item.image"
                      class="w-6 h-6 object-contain"
                      :alt="item.name"
                    >
                    <span class="text-sm font-medium text-neutral-700">{{ item.name }}</span>
                  </div>
                </template>
              </UCheckboxGroup>
            </FilterDrawerSection>
          </div>
          <div class="flex p-4 sm:p-6 md:flex-col gap-3 w-full bg-white">
            <AppButton
              block
              color="black"
              :label="$t('filters.show')"
              @click="applyFullDrawerFilters"
            />
            <AppButton
              block
              color="gray"
              :label="$t('filters.clear_filter')"
              @click="clearFilters"
            />
          </div>
        </div>
      </template>
    </UDrawer>
  </div>
</template>

<style scoped>
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
