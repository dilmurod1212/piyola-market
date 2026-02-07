<script setup lang="ts">
import { useIntersectionObserver, useWindowScroll } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { IFilterOptions, Product } from '~/types/product.types'
import { CommonService } from '~/services/common.api'
import type { Category } from '~/types/other.types'

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()
const commonStore = useCommonStore()
const localePath = useLocalePath()
const { y } = useWindowScroll()

const slug = computed(() => route.params.category as string)

const category = ref<Category | null>(null)
const products = ref<Product[]>([])
const loading = ref(true)
const isOpenDrawer = ref(false)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
const filterForm = ref({
  category_id: [] as number[],
  brand_id: [] as number[],
  badge_id: [] as number[],
  attributes: [] as number[],
  min_price: 0,
  max_price: 0,
  sort: 'popular'
})

const loadMoreTarget = ref<HTMLElement | null>(null)
definePageMeta({
  layoutProps: {
    showMobileHeader: false
  }
})

const handleCategoryChange = (id: number | null) => {
  if (!id) return
  const findSlugById = (cats: any[], targetId: number): string | undefined => {
    for (const cat of cats) {
      if (cat.id === targetId) return cat.slug
      if (cat.children) {
        const found = findSlugById(cat.children, targetId)
        if (found) return found
      }
    }
  }
  const newSlug = findSlugById(commonStore.categories, id)
  if (newSlug && newSlug !== slug.value) {
    router.push(`/catalog/${newSlug}`)
  }
}

// Parsing Query
const parseQuery = () => {
  const q = route.query
  if (q.brand_ids) {
    // Handle array or comma-separated string
    const val = Array.isArray(q.brand_ids) ? q.brand_ids[0] : q.brand_ids
    filterForm.value.brand_id = (val as string).split(',').map(Number).filter(Boolean)
  } else {
    filterForm.value.brand_id = []
  }

  if (q.attribute_value_ids) {
    const val = Array.isArray(q.attribute_value_ids) ? q.attribute_value_ids[0] : q.attribute_value_ids
    filterForm.value.attributes = (val as string).split(',').map(Number).filter(Boolean)
  } else {
    filterForm.value.attributes = []
  }

  filterForm.value.min_price = q.price_min ? Number(q.price_min) : 0
  filterForm.value.max_price = q.price_max ? Number(q.price_max) : 0
  filterForm.value.sort = q.sort ? (q.sort as string) : 'popular'
}

const applyFilters = (updates: Partial<typeof filterForm.value>) => {
  // We can just update query based on the new state merged with old state?
  // Actually, receiving specific updates. Let's merge locally then push to route.
  // Or better, let's just make helper functions call a central route update.

  // Actually, better to take the direct values passed from event and update route.

  const currentQuery = { ...route.query }

  // Brands
  if ('brand_id' in updates) {
    if (updates.brand_id?.length) currentQuery.brand_ids = updates.brand_id.join(',')
    else delete currentQuery.brand_ids
  }

  // Attributes
  if ('attributes' in updates) {
    if (updates.attributes?.length) currentQuery.attribute_value_ids = updates.attributes.join(',')
    else delete currentQuery.attribute_value_ids
  }

  // Price
  if ('min_price' in updates || 'max_price' in updates) {
    if (updates.min_price) currentQuery.price_min = String(updates.min_price)
    else delete currentQuery.price_min

    if (updates.max_price) currentQuery.price_max = String(updates.max_price)
    else delete currentQuery.price_max
  }

  // Sort
  if ('sort' in updates) {
    if (updates.sort && updates.sort !== 'popular') currentQuery.sort = updates.sort
    else delete currentQuery.sort
  }

  router.replace({ query: currentQuery })
}

// Ensure filterForm is populated from query on init and changes
watch(() => route.query, () => {
  parseQuery()
  if (categoryId.value) {
    page.value = 1
    products.value = []
    fetchProducts()
  }
}, { deep: true })

// Initialize
parseQuery()

// Add badges logic if needed
const fetchProducts = async (isLoadMore = false) => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      limit: 20
    }

    if (filterForm.value.category_id.length) {
      // Assuming backend takes single ID for main category context
      params.category_id = filterForm.value.category_id.join(',')
    }
    if (filterForm.value.brand_id.length) {
      params.brand_id = filterForm.value.brand_id.join(',')
    }
    if (filterForm.value.attributes.length) {
      params.attributes = filterForm.value.attributes.join(',')
    }
    if (filterForm.value.min_price) params.price_min = filterForm.value.min_price
    if (filterForm.value.max_price) params.price_max = filterForm.value.max_price
    if (filterForm.value.sort !== 'popular') params.sort = filterForm.value.sort
    // Add badge_id if needed
    if (filterForm.value.badge_id.length) {
      params.badge_id = filterForm.value.badge_id.join(',')
    }

    const res = await ProductService.getProducts(params)

    if (isLoadMore) {
      products.value.push(...(res.data || []))
    } else {
      products.value = res.data || []
    }

    total.value = res.total
    lastPage.value = res.last_page
  } catch (error) {
    console.error('Failed to fetch products:', error)
  } finally {
    loading.value = false
  }
}

const filterOptions = ref<IFilterOptions | null>(null)

// Add title meta
useHead({
  title: computed(() => category.value?.name[locale.value] || 'Catalog')
})
const categoryId = computed(() => category.value?.id || null)

// Fetch Category & Initial Data
const { data: fetchedCategory } = await useAsyncData(`category-${slug.value}`, () => CommonService.getCategory(slug.value))

if (fetchedCategory.value) {
  category.value = fetchedCategory.value
  if (category.value.id) {
    filterForm.value.category_id = [category.value.id]
  }
}

const breadcrumbs = computed(() => {
  const slug = route.params.slug as string
  const parent = commonStore.categories.find(s => s.slug === slug)
  const items: { label: string, to?: string }[] = [{ label: 'Home', to: localePath('/') }, {
    label: parent?.name?.[locale.value] || 'Products',
    to: `/category/${slug}`
  }, {
    label: category.value?.name?.[locale.value] || 'Products',
    to: undefined
  }]
  return items
})
// Fetch Filter Options
const fetchFilterOptions = async () => {
  try {
    filterOptions.value = await ProductService.getFilterOptions(category.value?.id)
  } catch (e) {
    console.error('Failed to fetch filter options', e)
  }
}

onMounted(() => {
  fetchProducts()
  fetchFilterOptions()
  if (!commonStore.categories?.length) commonStore.fetchCategories()
})

useIntersectionObserver(
  loadMoreTarget,
  (entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting && !loading.value && page.value < lastPage.value) {
      page.value++
      fetchProducts(true)
    }
  },
  { threshold: 0.1 }
)
</script>

<template>
  <div class="relative">
    <!-- Mobile Header - sticky -->
    <div class="md:hidden sticky top-0 z-40">
      <MobilePageHeader
        :title="category?.name[locale] || 'Products'"
      >
        <template #right>
          <UChip
            inset
            color="error"
            :ui="{ base: 'top-2 right-2' }"
            :show="Object.keys(route.query).filter(key => key !== 'sort').length"
          >
            <UButton
              icon="i-heroicons-adjustments-horizontal"
              size="xl"
              class="rounded-full bg-muted"
              variant="ghost"
              @click="isOpenDrawer = true"
            />
          </UChip>
        </template>
        <template #content>
          <div>
            <MobileSearch />
          </div>
          <ProductFilterBar
            v-model:open="isOpenDrawer"
            :product-type="category?.name[locale]"
            class="flex-nowrap!"
            :category-id="categoryId"
            :options="filterOptions"
            :initial-brands="filterForm.brand_id"
            :initial-attributes="filterForm.attributes"
            :initial-price="{ min: filterForm.min_price || null, max: filterForm.max_price || null }"
            :initial-sort="filterForm.sort"
            @update:category-id="handleCategoryChange"
            @filter:brands="(ids) => applyFilters({ brand_id: ids })"
            @filter:attributes="(attrs) => applyFilters({ attributes: attrs })"
            @filter:price="(range) => applyFilters({ min_price: range.min || 0, max_price: range.max || 0 })"
            @filter:sort="(s) => applyFilters({ sort: s })"
          />
        </template>
      </MobilePageHeader>
    </div>

    <div class="md:py-6">
      <!-- Desktop: Breadcrumbs & Title -->
      <UContainer class="hidden md:block">
        <AppBreadcrumbs :items="breadcrumbs" />
        <div class="flex items-center justify-between mb-6 mt-4">
          <h1 class="text-2xl md:text-4xl font-bold dark:text-white">
            {{ category?.name[locale] || 'Products' }}
            <span class="text-[#8F8FA1] font-normal text-sm">
              {{ $t('product.showing', { current: products.length, total }) }}
            </span>
          </h1>
        </div>
      </UContainer>

      <!-- Desktop: Filter Bar - sticky -->
      <div
        class="hidden md:block sticky top-[70px] z-40 bg-white transition-all duration-300"
        :class="{ 'shadow-lg': y > 150 }"
      >
        <UContainer class="py-3">
          <ProductFilterBar
            :product-type="category?.name[locale]"
            :category-id="categoryId"
            :options="filterOptions"
            :initial-brands="filterForm.brand_id"
            :initial-attributes="filterForm.attributes"
            :initial-price="{ min: filterForm.min_price || null, max: filterForm.max_price || null }"
            :initial-sort="filterForm.sort"
            @update:category-id="handleCategoryChange"
            @filter:brands="(ids) => applyFilters({ brand_id: ids })"
            @filter:attributes="(attrs) => applyFilters({ attributes: attrs })"
            @filter:price="(range) => applyFilters({ min_price: range.min || 0, max_price: range.max || 0 })"
            @filter:sort="(s) => applyFilters({ sort: s })"
          />
        </UContainer>
      </div>

      <!-- Products Grid -->
      <UContainer class="max-md:bg-white py-4 sm:py-6 md:py-0 max-md:rounded-2xl">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-4 md:gap-y-6 lg:gap-y-8 gap-x-2 md:gap-x-3 lg:gap-x-5">
          <ProductCard
            v-for="product in products"
            :key="product.id"
            :product="product"
          />
          <template v-if="loading">
            <ProductCardSkeleton
              v-for="i in 8"
              :key="i"
            />
          </template>
        </div>

        <!-- Empty State -->
        <div
          v-if="!loading && !products.length"
          class="flex flex-col items-center justify-center py-20 text-center"
        >
          <UIcon
            name="i-heroicons-shopping-bag"
            class="w-16 h-16 text-neutral-300 mb-4"
          />
          <h2 class="text-xl font-bold dark:text-white mb-2">
            {{ $t('product.product_not_found') }}
          </h2>
        </div>
      </UContainer>
    </div>

    <!-- Infinite Scroll Trigger -->
    <div
      ref="loadMoreTarget"
      class="h-10 mt-8"
    />
  </div>
</template>
