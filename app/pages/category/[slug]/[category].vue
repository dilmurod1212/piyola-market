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

watch(() => route.query, () => {
  if (categoryId.value) {
    page.value = 1
    products.value = []
    fetchProducts()
  }
}, { deep: true })

const fetchProducts = async (isLoadMore = false) => {
  const formatPrice = (value: string) => {
    return value.split(',').join('')
  }
  loading.value = true
  const query = route.query
  try {
    let params: any = {
      page: page.value,
      limit: 20
    }
    params.category_id = filterForm.value.category_id.join(',')

    params = { ...params, ...query, min_price: query.min_price ? formatPrice(query.min_price as string) : undefined, max_price: query.max_price ? formatPrice(query.max_price as string) : undefined }
    const res = await ProductService.getProducts(params)

    if (isLoadMore) {
      products.value.push(...(res.data || []))
    } else {
      products.value = res.data || []
    }

    total.value = res.total
    lastPage.value = res.last_page
  } finally {
    loading.value = false
  }
}

const filterOptions = ref<IFilterOptions | null>(null)

const categoryId = computed(() => category.value?.id || null)

// Fetch Category & Initial Data
const { data: fetchedCategory } = await useAsyncData(`category-${slug.value}`, () => CommonService.getCategory(slug.value))

if (fetchedCategory.value) {
  category.value = fetchedCategory.value
  if (category.value.id) {
    filterForm.value.category_id = [category.value.id]
  }
}

const categoryName = computed(() => category.value?.name?.[locale.value] || '')
const parentName = computed(() => {
  const parentSlug = route.params.slug as string
  const parent = commonStore.categories.find(s => s.slug === parentSlug)
  return parent?.name?.[locale.value] || ''
})
const breadcrumbs = computed(() => {
  const slug = route.params.slug as string
  const parent = commonStore.categories.find(s => s.slug === slug)
  const items: { label: string, to?: string }[] = [{ label: t('header.home'), to: localePath('/') }, {
    label: parent?.name?.[locale.value] || 'Products',
    to: `/category/${slug}`
  }, {
    label: category.value?.name?.[locale.value] || 'Products',
    to: undefined
  }]
  return items
})

const seoTitle = computed(() => {
  if (!categoryName.value) return t('main.title')
  const name = parentName.value ? `${categoryName.value} — ${parentName.value}` : categoryName.value
  return t('seo.category_title', { name })
})
const seoDescription = computed(() => {
  if (!categoryName.value) return t('main.description')
  return t('seo.category_description', { name: categoryName.value })
})
const canonicalUrl = computed(() => {
  const parentSlug = route.params.slug as string
  const childSlug = route.params.category as string
  if (!parentSlug || !childSlug) return ''
  return `https://piyolamarket.uz${localePath(`/category/${parentSlug}/${childSlug}`)}`
})
const categoryJsonLd = computed(() => {
  if (!breadcrumbs.value.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbs.value.map((b, i) => ({
      '@type': 'ListItem',
      'position': i + 1,
      'name': b.label,
      ...(b.to ? { item: `https://piyolamarket.uz${b.to.startsWith('/') ? b.to : '/' + b.to}` } : {})
    }))
  }
})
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
  script: computed(() => categoryJsonLd.value ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(categoryJsonLd.value) }] : [])
})
// Fetch Filter Options
const fetchFilterOptions = async () => {
  filterOptions.value = await ProductService.getFilterOptions(category.value?.id)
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
  <div class="relative bg-white">
    <!-- Mobile Header - sticky -->
    <div class="md:hidden sticky top-0 z-40">
      <MobilePageHeader
        class="bg-white!"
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
            :product-type="category?.name[locale] as string"
            class="flex-nowrap!"
            :category-id="categoryId"
            :options="filterOptions"
            :initial-brands="filterForm.brand_id"
            :initial-attributes="filterForm.attributes"
            :initial-price="{ min: filterForm.min_price || null, max: filterForm.max_price || null }"
            :initial-sort="filterForm.sort"
            @update:category-id="handleCategoryChange"
          />
        </template>
      </MobilePageHeader>
    </div>

    <div class="md:py-6">
      <!-- Desktop: Breadcrumbs & Title -->
      <UContainer class="hidden md:block">
        <AppBreadcrumbs :items="breadcrumbs" />
        <div class="flex items-center justify-between mt-4">
          <h1 class="text-2xl md:text-4xl font-bold dark:text-white">
            {{ category?.name[locale] || 'Products' }}
            <span class="text-gray font-normal text-sm">
              {{ $t('product.showing', { current: products.length, total }) }}
            </span>
          </h1>
        </div>
      </UContainer>

      <!-- Desktop: Filter Bar - sticky -->
      <div
        class="hidden md:block sticky top-20 z-40 bg-white transition-all duration-300"
        :class="{ 'shadow-lg': y > 150 }"
      >
        <UContainer class="py-3">
          <ProductFilterBar
            :product-type="category?.name[locale] as string"
            :category-id="categoryId"
            :options="filterOptions"
            :initial-brands="filterForm.brand_id"
            :initial-attributes="filterForm.attributes"
            :initial-price="{ min: filterForm.min_price || null, max: filterForm.max_price || null }"
            :initial-sort="filterForm.sort"
            @update:category-id="handleCategoryChange"
          />
        </UContainer>
      </div>

      <!-- Products Grid -->
      <UContainer class="mt-4 md:mt-6 md:py-0 max-md:rounded-2xl">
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
        <AppEmpty v-if="!loading && !products.length" />
      </UContainer>
    </div>

    <!-- Infinite Scroll Trigger -->
    <div
      ref="loadMoreTarget"
      class="h-10 mt-8"
    />
  </div>
</template>
