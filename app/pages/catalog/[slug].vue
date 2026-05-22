<script setup lang="ts">
import { useIntersectionObserver, useWindowScroll } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { IFilterOptions, Product } from '~/types/product.types'
import { CommonService } from '~/services/common.api'
import type { Category } from '~/types/other.types'

const route = useRoute()
const router = useRouter()
const { locale, t } = useI18n()
const commonStore = useCommonStore()
const localePath = useLocalePath()
const { y } = useWindowScroll()

const slug = computed(() => route.params.slug as string)

const isOpenDrawer = ref(false)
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
    router.push(localePath(`/category/${newSlug}`))
  }
}

// Parsing Query
const parseQuery = () => {
  const q = route.query

  // Brands
  if (q.brand_ids) {
    const val = Array.isArray(q.brand_ids) ? q.brand_ids[0] : q.brand_ids
    filterForm.value.brand_id = (val as string).split(',').map(Number).filter(Boolean)
  } else {
    filterForm.value.brand_id = []
  }

  // Attributes
  if (q.attribute_value_ids) {
    const val = Array.isArray(q.attribute_value_ids) ? q.attribute_value_ids[0] : q.attribute_value_ids
    filterForm.value.attributes = (val as string).split(',').map(Number).filter(Boolean)
  } else {
    filterForm.value.attributes = []
  }

  // Price
  filterForm.value.min_price = q.price_min ? Number(q.price_min) : 0
  filterForm.value.max_price = q.price_max ? Number(q.price_max) : 0

  // Sort
  filterForm.value.sort = q.sort ? (q.sort as string) : 'popular'
}

const applyFilters = (updates: Partial<typeof filterForm.value>) => {
  const currentQuery = { ...route.query }

  // Brands
  if ('brand_id' in updates) {
    if (updates.brand_id?.length) {
      currentQuery.brand_ids = updates.brand_id.join(',')
    } else {
      delete currentQuery.brand_ids
    }
  }

  // Attributes
  if ('attributes' in updates) {
    if (updates.attributes?.length) {
      currentQuery.attribute_value_ids = updates.attributes.join(',')
    } else {
      delete currentQuery.attribute_value_ids
    }
  }

  if ('min_price' in updates || 'max_price' in updates) {
    if (updates.min_price) {
      currentQuery.price_min = String(updates.min_price)
    } else {
      delete currentQuery.price_min
    }

    if (updates.max_price) {
      currentQuery.price_max = String(updates.max_price)
    } else {
      delete currentQuery.price_max
    }
  }

  if ('sort' in updates) {
    if (updates.sort && updates.sort !== 'popular') {
      currentQuery.sort = updates.sort
    } else {
      delete currentQuery.sort
    }
  }

  router.replace({ query: currentQuery })
}

watch(() => route.query, () => {
  parseQuery()
  if (categoryId.value) {
    page.value = 1
    products.value = []
    fetchProducts()
  }
}, { deep: true })

parseQuery()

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
    if (filterForm.value.attributes.length) {
      params.attributes = filterForm.value.attributes.join(',')
    }
    if (filterForm.value.min_price) {
      params.price_min = filterForm.value.min_price
    }
    if (filterForm.value.max_price) {
      params.price_max = filterForm.value.max_price
    }
    if (filterForm.value.sort !== 'popular') {
      params.sort = filterForm.value.sort
    }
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
          to: isLast ? undefined : localePath(`/category/${p.slug}`)
        })
      })
    } else {
      items.push({ label: category.value.name[locale.value], to: undefined })
    }
  }
  return items
})

const categoryId = computed(() => category.value?.id || null)

const { data: fetchedCategory } = await useAsyncData(`category-${slug.value}`, () => CommonService.getCategory(slug.value, true))

if (fetchedCategory.value) {
  category.value = fetchedCategory.value
  if (category.value.id) {
    filterForm.value.category_id = [category.value.id]
  }
}

const categoryName = computed(() => category.value?.name?.[locale.value] || '')
const seoTitle = computed(() => categoryName.value ? t('seo.catalog_title', { name: categoryName.value }) : t('main.title'))
const seoDescription = computed(() => categoryName.value ? t('seo.catalog_description', { name: categoryName.value }) : t('main.description'))
const canonicalUrl = computed(() => slug.value ? `https://piyolamarket.uz${localePath(`/catalog/${slug.value}`)}` : '')
const catalogJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  'itemListElement': breadcrumbs.value.map((b, i) => ({
    '@type': 'ListItem',
    'position': i + 1,
    'name': b.label,
    ...(b.to ? { item: `https://piyolamarket.uz${b.to}` } : {})
  }))
}))
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogUrl: canonicalUrl,
  ogImage: () => category.value?.image || 'https://piyolamarket.uz/android-chrome-512x512.png',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: () => category.value?.image || 'https://piyolamarket.uz/android-chrome-512x512.png'
})
useHead({
  link: computed(() => canonicalUrl.value ? [{ rel: 'canonical', href: canonicalUrl.value }] : []),
  script: computed(() => [{ type: 'application/ld+json', innerHTML: JSON.stringify(catalogJsonLd.value) }])
})

const fetchFilterOptions = async () => {
  try {
    filterOptions.value = await ProductService.getFilterOptions(category.value?.id)
  } catch (e) {
  }
}

onMounted(() => {
  fetchProducts()
  fetchFilterOptions()
  if (!commonStore.categories?.length) {
    commonStore.fetchCategories()
  }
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
  <div class="bg-white">
    <div class="md:hidden sticky top-0 z-50">
      <MobilePageHeader
        :title="category?.name[locale] || 'Products'"
      >
        <template #right>
          <UButton
            icon="i-heroicons-adjustments-horizontal"
            size="xl"
            class="rounded-full bg-muted"
            variant="ghost"
            @click="isOpenDrawer = true"
          />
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
      <UContainer class="mb-4 hidden md:block">
        <AppBreadcrumbs :items="breadcrumbs" />
      </UContainer>
      <UContainer class="hidden md:flex items-center justify-between">
        <h1 class="text-2xl md:text-4xl font-bold">
          {{ category?.name[locale] || 'Products' }}
          <span class="text-[#8F8FA1] font-normal text-sm">
            {{ $t('product.showing', { current: products.length, total }) }}
          </span>
        </h1>
      </UContainer>
      <div
        class="hidden md:block z-40 sticky bg-white dark:bg-neutral-900 top-20 -mx-4 px-4 md:mx-0 md:px-0 mb-6"
        :class="{ 'shadow-lg': y > 150 }"
      >
        <UContainer>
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
      <UContainer class="mt-4 md:mt-6 py-4 sm:py-6 md:py-0 max-md:rounded-2xl grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-4 md:gap-y-6 lg:gap-y-8 gap-x-2 md:gap-x-3 lg:gap-x-5">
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
      </UContainer>

      <UContainer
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
      </UContainer>

      <div
        ref="loadMoreTarget"
        class="h-6 md:h-10 mt-4 md:mt-8"
      />
    </div>
  </div>
</template>
