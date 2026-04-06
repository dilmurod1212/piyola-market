<script setup lang="ts">
import type { IFilterAttribute, IFilterOptions } from '~/types/product.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import FilterAttributeButton from '~/components/Product/FilterAttributeButton.vue'
import FilterCategoryButton from '~/components/Product/FilterCategoryButton.vue'
import FilterBrandsButton from '~/components/Product/FilterBrandsButton.vue'
import FilterPriceButton from '~/components/Product/FilterPriceButton.vue'
import FilterSortButton from '~/components/Product/FilterSortButton.vue'
import useFilterStore from '~/stores/filter'
import { ProductMobileFilterDrawer } from '#components'

const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smallerOrEqual('md')
const filterStore = useFilterStore()

const props = defineProps<{
  categoryId: number | null
  options: IFilterOptions | null
  initialBrands?: number[]
  initialAttributes?: number[]
  initialPrice?: { min: number | null, max: number | null }
  initialSort?: string
  productType: string
}>()

const router = useRouter()
const route = useRoute()
const { locale, t } = useI18n()

const { state } = storeToRefs(filterStore)

const selectedSort = ref(props.initialSort || 'popular')

const isFullDrawerOpen = defineModel<boolean>('open', { default: false })

const isMobileDrawerOpen = ref(false)
const mobileDrawerType = ref<'sort' | 'price' | 'category' | 'brands' | 'attribute'>('sort')

const sortLabels = computed(() => ({
  popular: t('filters.popular'),
  price_asc: t('filters.price_low_to_high'),
  price_desc: t('filters.price_high_to_low'),
  newest: t('filters.newest')
}))

const sortOptions = computed<{ value: string, label: string }[]>(() => ([
  { value: '', label: t('filters.popular') },
  { value: 'price_asc', label: t('filters.price_low_to_high') },
  { value: 'price_desc', label: t('filters.price_high_to_low') },
  { value: 'newest', label: t('filters.newest') }
]))

const hasActiveFilters = computed(() => {
  return state.value.attributes.length > 0 || state.value.brand_id.length > 0 || state.value.min_price || state.value.max_price || state.value.sort
})

const openMobileDrawer = (type: typeof mobileDrawerType.value, attribute?: IFilterAttribute) => {
  mobileDrawerType.value = type
  const overlay = useOverlay()
  const drawer = overlay.create(ProductMobileFilterDrawer)

  const labels = reactive({
    sort: t('filters.sort_by_price'),
    price: t('filters.price'),
    category: t('filters.clothes_type', { product: props.productType }),
    brands: t('filters.brands'),
    attribute: attribute?.name?.[locale.value]
  })
  drawer.open({ type, attribute, title: labels[type], options: props.options, categoryId: props.categoryId, sortOptions: sortOptions.value })
}

const clearFilters = () => {
  filterStore.clearFilters()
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
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 pt-3 md:py-4 overflow-x-auto no-scrollbar">
    <FilterSortButton
      v-model="selectedSort"
      :is-mobile="isMobile"
      :sort-labels="sortLabels"
      :sort-options="sortOptions"
      @open-mobile="openMobileDrawer('sort')"
    />

    <UButton
      icon="i-heroicons-adjustments-horizontal"
      :label="$t('filters.filter')"
      variant="soft"
      class="max-md:hidden rounded-2xl bg-secondary-300! px-4  md:py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2"
      @click="isFullDrawerOpen = true"
    />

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

    <FilterPriceButton
      @open-mobile="openMobileDrawer('price')"
    />

    <template v-if="options?.attributes?.length">
      <FilterAttributeButton
        v-for="attr in options.attributes"
        :key="attr.id"
        :attribute="attr"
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
        class="rounded-2xl bg-secondary-300 px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none"
        variant="soft"
      />
    </template>
    <FilterBrandsButton
      v-if="options?.brands?.length"
      :brands="options.brands"
      @open-mobile="openMobileDrawer('brands')"
    />
    <UButton
      v-if="hasActiveFilters"
      :label="$t('filters.clear_filter')"
      class="rounded-2xl px-4 py-1 md:py-2 text-base leading-6 font-medium border-none shadow-none ring-0 gap-2 ml-auto"
      color="error"
      @click="clearFilters"
    />
    <ProductFilterDrawer
      v-model:open="isFullDrawerOpen"
      v-bind="{ options, categoryId }"
    />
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
