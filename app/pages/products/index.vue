<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { Product } from '~/types/product.types'

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()
const commonStore = useCommonStore()

const products = ref<Product[]>([])
const loading = ref(true)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)

const loadMoreTarget = ref<HTMLElement | null>(null)

const currentCategoryId = computed(() => Number(route.query.category_id) || null)

const selectedBrandIds = ref<number[]>([])
const priceRange = ref<{ min: number | null, max: number | null }>({ min: null, max: null })

const applyBrandFilter = (ids: number[]) => {
  selectedBrandIds.value = ids
  page.value = 1
  products.value = []
  fetchProducts()
}

const applyPriceFilter = (range: { min: number | null, max: number | null }) => {
  priceRange.value = range
  page.value = 1
  products.value = []
  fetchProducts()
}

const fetchProducts = async (isLoadMore = false) => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      category_id: currentCategoryId.value,
      limit: 20
    }
    
    if (selectedBrandIds.value.length) {
      params.brand_ids = selectedBrandIds.value
    }
    if (priceRange.value.min) params.price_min = priceRange.value.min
    if (priceRange.value.max) params.price_max = priceRange.value.max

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

// Reset and fetch when category changes
watch(currentCategoryId, () => {
  selectedBrandIds.value = [] // Optional: reset brands on category change?
  // priceRange.value = { min: null, max: null } // Optional: reset price?
  page.value = 1
  products.value = [] // Clear current list
  fetchProducts()
})

// Initial fetch
onMounted(() => {
  fetchProducts()
  if (!commonStore.categories.length) {
    commonStore.fetchCategories()
  }
})

// Setup Infinite Scroll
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

const selectCategory = (id: number | null) => {
  if (currentCategoryId.value === id) return
  
  router.push({
    query: {
      ...route.query,
      category_id: id || undefined
    }
  })
}
</script>

<template>
  <UContainer class="py-10">
    <div class="flex flex-col lg:flex-row gap-8">
      <aside class="w-full lg:w-64 shrink-0">
        <div class="sticky top-24">
          <ProductFilter
            :model-value="currentCategoryId"
            @update:model-value="selectCategory"
            @filter:brands="applyBrandFilter"
            @filter:price="applyPriceFilter"
          />
        </div>
      </aside>

      <!-- Products Grid -->
      <main class="flex-1">
        <div class="flex items-center justify-between mb-8">
          <h1 class="text-2xl md:text-3xl font-bold dark:text-white">
            {{ currentCategoryId ? commonStore.categories.find(c => c.id === currentCategoryId)?.name[locale] : 'All Products' }}
          </h1>
          <p class="text-neutral-500 dark:text-neutral-400 text-sm">
            Showing {{ products.length }} of {{ total }} products
          </p>
        </div>

        <!-- Grid -->
        <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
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
            Try adjusting your filters or category selection.
          </p>
        </div>

        <!-- Infinite Scroll Trigger -->
        <div
          ref="loadMoreTarget"
          class="h-10 mt-8"
        />
      </main>
    </div>
  </UContainer>
</template>
