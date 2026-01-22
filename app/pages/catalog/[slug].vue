<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { IFilterOptions, Product } from '~/types/product.types'
import { CommonService } from '~/services/common.api'
import type { Category } from '~/types/other.types'

const route = useRoute()
const router = useRouter()
const { locale, t } = useI18n()
const commonStore = useCommonStore()
const localePath = useLocalePath()

const slug = computed(() => route.params.slug as string)

const category = ref<Category | null>(null)
const products = ref<Product[]>([])
const loading = ref(true)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
const filterForm = ref({
  category_id: [] as number[],
  brand_id: [] as number[],
  badge_id: [] as number[],
  min_price: 0,
  max_price: 0
})

const loadMoreTarget = ref<HTMLElement | null>(null)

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

  filterForm.value.min_price = q.price_min ? Number(q.price_min) : 0
  filterForm.value.max_price = q.price_max ? Number(q.price_max) : 0
}

const applyBrandFilter = (ids: number[]) => {
  const query: any = { ...route.query }
  if (ids.length) {
    query.brand_ids = ids.join(',')
  } else {
    delete query.brand_ids
  }
  router.replace({ query })
}

const applyPriceFilter = (range: { min: number | null, max: number | null }) => {
  const query: any = { ...route.query }
  if (range.min) query.price_min = range.min
  else delete query.price_min
  if (range.max) query.price_max = range.max
  else delete query.price_max
  router.replace({ query })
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
      params.brand_ids = filterForm.value.brand_id.join(',')
    }
    if (filterForm.value.min_price) params.price_min = filterForm.value.min_price
    if (filterForm.value.max_price) params.price_max = filterForm.value.max_price
    // Add badge_id if needed
    if (filterForm.value.badge_id.length) {
      params.badge_ids = filterForm.value.badge_id.join(',')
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

const breadcrumbs = computed(() => {
  const items: { label: string, to?: string }[] = [{ label: t('header.home'), to: localePath('/') }]

  if (category.value && commonStore.categories.length) {
    const findPath = (cats: Category[], targetId: number, path: Category[] = []): Category[] | null => {
      for (const cat of cats) {
        if (cat.id === targetId) return [...path, cat]
        if (cat.children?.length) {
          const found = findPath(cat.children, targetId, [...path, cat])
          if (found) return found
        }
      }
      return null
    }

    const path = findPath(commonStore.categories, category.value.id)
    if (path) {
      path.forEach((p, index) => {
        const isLast = index === path.length - 1
        items.push({
          label: p.name[locale.value],
          to: isLast ? undefined : `/category/${p.id}`
        })
      })
    } else {
      items.push({ label: category.value.name[locale.value], to: undefined })
    }
  }
  return items
})

// Add title meta
useHead({
  title: computed(() => category.value?.name[locale.value] || 'Catalog')
})
const categoryId = computed(() => category.value?.id || null)

// Fetch Category & Initial Data
const { data: fetchedCategory } = await useAsyncData(`category-${slug.value}`, () => CommonService.getCategory(slug.value, true))

if (fetchedCategory.value) {
  category.value = fetchedCategory.value
  if (category.value.id) {
    filterForm.value.category_id = [category.value.id]
  }
}

// Fetch Filter Options
const fetchFilterOptions = async () => {
  try {
    filterOptions.value = await ProductService.getFilterOptions()
  } catch (e) {
    console.error('Failed to fetch filter options', e)
  }
}

onMounted(() => {
  fetchProducts()
  fetchFilterOptions()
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
  <UContainer class="py-6">
    <div class="mb-4">
      <AppBreadcrumbs :items="breadcrumbs" />
    </div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl md:text-4xl font-bold dark:text-white">
        {{ category?.name[locale] || 'Products' }}
        <span class="text-[#8F8FA1]  font-normal text-sm">
          Showing {{ products.length }} of {{ total }} products
        </span>
      </h1>
    </div>
    <div class="sticky bg-white top-[70px] z-40  -mx-4 px-4 md:mx-0 md:px-0 mb-6">
      <ProductFilterBar
        :category-id="categoryId"
        :options="filterOptions"
        :initial-brands="filterForm.brand_id"
        :initial-price="{ min: filterForm.min_price || null, max: filterForm.max_price || null }"
        @update:category-id="handleCategoryChange"
        @filter:brands="applyBrandFilter"
        @filter:price="applyPriceFilter"
      />
    </div>
    <!-- Grid -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-4 md:gap-y-6 lg:gap-y-8 gap-x-2 md:gap-x-3 lg:gap-x-5">
      <!-- Reuse existing product card -->
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
      />

      <!-- Skeletons for loading more -->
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
        No products found
      </h2>
      <p class="text-neutral-500">
        Try adjusting your filters.
      </p>
    </div>

    <!-- Infinite Scroll Trigger -->
    <div
      ref="loadMoreTarget"
      class="h-10 mt-8"
    />
  </UContainer>
</template>
