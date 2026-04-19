<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { ProductService } from '~/services/product.api'
import type { Product } from '~/types/product.types'

const { t } = useI18n()

const products = ref<Product[]>([])
const loading = ref(false)
const page = ref(1)
const lastPage = ref(1)
const loadMoreTarget = ref<HTMLElement | null>(null)

const fetchProducts = async (isLoadMore = false) => {
  if (loading.value) return
  loading.value = true
  try {
    const params = {
      page: page.value,
      limit: 6,
      shuffle: true
    }
    const res = await ProductService.getProducts(params)
    if (isLoadMore) {
      products.value.push(...(res.data.filter(product => product.is_publish) || []))
    } else {
      products.value = res.data.filter(product => product.is_publish) || []
    }
    lastPage.value = res.last_page
  } finally {
    loading.value = false
  }
}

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

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <section class="py-4 md:py-6 lg:py-10 max-lg:rounded-2xl max-lg:mb-2">
    <UContainer>
      <!-- Section Title -->
      <h2 class="font-bold text-xl md:text-4xl leading-[100%] mb-3 md:mb-5 lg:mb-8 capitalize">
        {{ t('product.all_products') }}
      </h2>

      <!-- Products Grid -->
      <div class="grid grid-cols-2 gap-2 md:gap-3 lg:gap-5 mb-4 md:mb-10">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
        />
        <!-- Loading State Skeleton -->
        <template v-if="loading">
          <ProductCardSkeleton
            v-for="i in 4"
            :key="'skeleton_' + i"
          />
        </template>
      </div>

      <!-- Scroll Sentinel -->
      <div
        ref="loadMoreTarget"
        class="h-10 mt-4"
      />
    </UContainer>
  </section>
</template>
