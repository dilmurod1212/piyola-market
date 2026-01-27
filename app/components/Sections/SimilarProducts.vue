<script setup lang="ts">
import { ProductService } from '~/services/product.api'
import type { Product } from '~/types/product.types'

const { t } = useI18n()

const props = defineProps<{
  productId: number
}>()

const products = ref<Product[]>([])
const loading = ref(true)

const fetchSimilarProducts = async () => {
  loading.value = true
  try {
    const res = await ProductService.getSimilarProducts(props.productId)
    products.value = res.data || []
  } catch (error) {
    console.error('Failed to fetch similar products:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSimilarProducts()
})

watch(() => props.productId, () => {
  fetchSimilarProducts()
})
</script>

<template>
  <section
    v-if="loading || products.length > 0"
    class="pb-4 md:py-6 lg:py-10"
  >
    <h2 class="text-xl md:text-2xl md:text-[36px] font-bold text-neutral-900 dark:text-white mb-2 md:mb-5">
      {{ t('product.similar_products') }}
    </h2>

    <div
      v-if="loading"
      class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-4 lg:gap-6"
    >
      <ProductCardSkeleton
        v-for="n in 5"
        :key="n"
      />
    </div>

    <div
      v-else-if="products.length > 0"
      class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-4 lg:gap-6"
    >
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        class="max-w-none!"
      />
    </div>
  </section>
</template>
