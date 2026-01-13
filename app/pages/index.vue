<script setup lang="ts">
import type { Product } from '~/types/product.types'

const commonStore = useCommonStore()

const kidsProducts = ref<Product[]>([])
const womenProducts = ref<Product[]>([])
const saleProducts = ref<Product[]>([])

const loading = reactive({
  kids: true,
  women: true,
  sale: true
})

onMounted(async () => {
  // Parallel fetching
  const [kids, women, sale] = await Promise.all([
    commonStore.fetchProducts({ category_slug: 'boys', limit: 10 }),
    commonStore.fetchProducts({ category_slug: 'girls', limit: 10 }),
    commonStore.fetchProducts({ limit: 10 })
  ])

  kidsProducts.value = kids
  womenProducts.value = women
  saleProducts.value = sale

  loading.kids = false
  loading.women = false
  loading.sale = false
})
</script>

<template>
  <div>
    <SectionsHero />
    <SectionsCategories />

    <SectionsProducts
      v-if="loading.kids || kidsProducts.length"
      title="Kids Fashion"
      :products="kidsProducts"
      :loading="loading.kids"
    />

    <SectionsProducts
      v-if="loading.women || womenProducts.length"
      title="Women Fashion"
      :products="womenProducts"
      :loading="loading.women"
    />
    <SectionsBanner
      v-if="commonStore.separateBanners?.image"
      :image="commonStore.separateBanners?.image"
      :link="commonStore.separateBanners?.url"
    />
    <SectionsProducts
      v-if="loading.sale || saleProducts.length"
      title="Most Popular"
      :products="saleProducts"
      :loading="loading.sale"
    />
  </div>
</template>
