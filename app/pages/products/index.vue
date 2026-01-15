<script setup lang="ts">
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

const currentPage = computed({
  get: () => Number(route.query.page) || 1,
  set: (val) => {
    router.push({ query: { ...route.query, page: val } })
  }
})

const currentCategoryId = computed(() => Number(route.query.category_id) || null)

const fetchProducts = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      category_id: currentCategoryId.value,
      limit: 20
    }
    const res = await ProductService.getProducts(params)
    products.value = res.data || []
    total.value = res.total
    lastPage.value = res.last_page
  } catch (error) {
    console.error('Failed to fetch products:', error)
  } finally {
    loading.value = false
  }
}

watch([() => route.query.page, () => route.query.category_id], () => {
  fetchProducts()
})

onMounted(() => {
  fetchProducts()
  if (!commonStore.categories.length) {
    commonStore.fetchCategories()
  }
})

const selectCategory = (id: number | null) => {
  router.push({
    query: {
      ...route.query,
      category_id: id || undefined,
      page: 1
    }
  })
}
</script>

<template>
  <UContainer class="py-10">
    <div class="flex flex-col lg:flex-row gap-8">
      <!--      <aside class="w-full lg:w-64 shrink-0"> -->
      <!--        <div class="sticky top-24 space-y-6"> -->
      <!--          <div> -->
      <!--            <h3 class="font-bold text-lg mb-4 dark:text-white"> -->
      <!--              Categories -->
      <!--            </h3> -->
      <!--            <ul class="space-y-2"> -->
      <!--              <li> -->
      <!--                <button -->
      <!--                  class="w-full text-left px-3 py-2 rounded-md transition-colors" -->
      <!--                  :class="!currentCategoryId ? 'bg-primary-500 text-white font-semibold' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'" -->
      <!--                  @click="selectCategory(null)" -->
      <!--                > -->
      <!--                  All Products -->
      <!--                </button> -->
      <!--              </li> -->
      <!--              <li -->
      <!--                v-for="category in commonStore.categories" -->
      <!--                :key="category.id" -->
      <!--              > -->
      <!--                <button -->
      <!--                  class="w-full text-left px-3 py-2 rounded-md transition-colors" -->
      <!--                  :class="currentCategoryId === category.id ? 'bg-primary-500 text-white font-semibold' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'" -->
      <!--                  @click="selectCategory(category.id)" -->
      <!--                > -->
      <!--                  {{ category.name[locale] }} -->
      <!--                </button> -->
      <!--              </li> -->
      <!--            </ul> -->
      <!--          </div> -->
      <!--        </div> -->
      <!--      </aside> -->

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

        <!-- Loading State -->
        <div
          v-if="loading"
          class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          <ProductSkeleton
            v-for="i in 8"
            :key="i"
          />
        </div>

        <!-- Empty State -->
        <div
          v-else-if="!products.length"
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

        <!-- Grid -->
        <template v-else>
          <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
            <ProductCard
              v-for="product in products"
              :key="product.id"
              :product="product"
            />
          </div>

          <!-- Pagination -->
          <div
            v-if="lastPage > 1"
            class="mt-12 flex justify-center"
          >
            <UPagination
              v-model="currentPage"
              :page-count="20"
              :total="total"
              :ui="{
                root: 'flex items-center gap-1',
                item: 'min-w-[40px] h-10 flex items-center justify-center rounded-lg'
              }"
            />
          </div>
        </template>
      </main>
    </div>
  </UContainer>
</template>
