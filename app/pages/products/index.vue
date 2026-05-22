<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { Product, IFilterOptions } from '~/types/product.types'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const localePath = useLocalePath()
const commonStore = useCommonStore()

const seoTitle = computed(() => t('main.title'))
const seoDescription = computed(() => t('main.description'))
const canonicalUrl = computed(() => `https://piyolamarket.uz${localePath('/products')}`)
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogUrl: canonicalUrl,
  ogImage: 'https://piyolamarket.uz/android-chrome-512x512.png',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription
})
useHead({
  link: [{ rel: 'canonical', href: canonicalUrl.value }]
})

const products = ref<Product[]>([])
const loading = ref(true)
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)

const loadMoreTarget = ref<HTMLElement | null>(null)

const filterOptions = ref<IFilterOptions | null>(null)
const filterForm = ref({
  category_id: [] as number[],
  brand_id: [] as number[],
  badge_id: [] as number[],
  min_price: 0,
  max_price: 0
})

const parseQuery = () => {
  const q = route.query
  if (q.category_id) {
    const str = (Array.isArray(q.category_id) ? q.category_id[0] : q.category_id) || ''
    filterForm.value.category_id = str.split(',').map(Number).filter(Boolean)
  } else {
    filterForm.value.category_id = []
  }

  if (q.brand_id) {
    const str = (Array.isArray(q.brand_id) ? q.brand_id[0] : q.brand_id) || ''
    filterForm.value.brand_id = str.split(',').map(Number).filter(Boolean)
  } else {
    filterForm.value.brand_id = []
  }

  filterForm.value.min_price = q.min_price ? Number(q.min_price) : 0
  filterForm.value.max_price = q.max_price ? Number(q.max_price) : 0
}

const updateCategories = (ids: number[]) => {
  const categories = filterOptions.value?.categories || commonStore.categories
  let uniqueIds = [...ids]

  if (categories?.length) {
    uniqueIds = ids.filter((id) => {
      const parent = categories.find(c => c.id === id)
      if (parent && parent.children?.length) {
        const hasSelectedChild = parent.children.some(child => ids.includes(child.id))
        return !hasSelectedChild
      }
      return true
    })
  }

  const query = { ...route.query }
  if (uniqueIds.length) query.category_id = uniqueIds.join(',')
  else delete query.category_id
  router.push({ query })
}

const applyBrandFilter = (ids: number[]) => {
  const query = { ...route.query }
  if (ids.length) query.brand_id = ids.join(',')
  else delete query.brand_id
  router.push({ query })
}

const applyPriceFilter = (range: { min: number | null, max: number | null }) => {
  const query: any = { ...route.query }
  if (range.min) query.min_price = range.min
  else delete query.min_price
  if (range.max) query.max_price = range.max
  else delete query.max_price
  router.push({ query })
}

const fetchProducts = async (isLoadMore = false) => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      limit: 20
    }

    if (filterForm.value.category_id.length) {
      params.category_id = filterForm.value.category_id.join(',')
    }

    if (filterForm.value.brand_id.length) {
      params.brand_id = filterForm.value.brand_id.join(',')
    }
    if (filterForm.value.min_price) params.price_min = filterForm.value.min_price
    if (filterForm.value.max_price) params.price_max = filterForm.value.max_price

    const res = await ProductService.getProducts(params)

    if (isLoadMore) {
      products.value.push(...(res.data || []))
    } else {
      products.value = res.data || []
    }

    total.value = res.total
    lastPage.value = res.last_page
  } catch (error) {
  } finally {
    loading.value = false
  }
}

watch(() => route.query, () => {
  parseQuery()
  page.value = 1
  products.value = []
  fetchProducts()
}, { deep: true })

// Initial fetch
const filterLoading = ref(true)

// ...

onMounted(async () => {
  try {
    filterOptions.value = await ProductService.getFilterOptions()
  } catch (e) {
  } finally {
    filterLoading.value = false
  }

  parseQuery()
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
</script>

<template>
  <UContainer class="py-10">
    <div class="flex flex-col lg:flex-row gap-8">
      <aside class="w-full lg:w-64 shrink-0">
        <div class="sticky top-24">
          <ProductFilterSkeleton v-if="filterLoading" />
          <ProductFilter
            v-else
            :model-value="filterForm.category_id"
            :options="filterOptions"
            :initial-brands="filterForm.brand_id"
            :initial-price="{ min: filterForm.min_price || null, max: filterForm.max_price || null }"
            @update:model-value="updateCategories"
            @filter:brands="applyBrandFilter"
            @filter:price="applyPriceFilter"
          />
        </div>
      </aside>

      <!-- Products Grid -->
      <main class="flex-1">
        <div class="flex items-center justify-between mb-8">
          <h1 class="text-2xl md:text-3xl font-bold dark:text-white">
            {{ filterForm.category_id.length ? $t('product.all_products') : $t('product.all_products') }}
          </h1>
          <p class="text-neutral-500 dark:text-neutral-400 text-sm">
            {{ $t('product.showing', { current: products.length, total }) }}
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
            {{ $t('product.no_products') }}
          </h2>
          <p class="text-neutral-500">
            {{ $t('product.adjust_filters') }}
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
