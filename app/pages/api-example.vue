<script setup lang="ts">
useSeoMeta({
  robots: 'noindex, nofollow'
})

// Simple interface for the expected data
interface Product {
  id: number
  title: string
  price: number
  description: string
}

// 1. Basic usage - data is fetched on the server during SSR or client during navigation
const { data, loading, error, refresh } = await useApi<Product[]>('/products')

// 2. Conditional fetching or manual triggers
const productId = ref(1)
const { data: product, refresh: refreshProduct } = await useApi<Product>(() => `/products/${productId.value}`, {
  lazy: true, // Don't block navigation
  watch: [productId] // Re-fetch when productId changes
})

// 3. Post request example
const createProduct = async () => {
  try {
    const newProduct = await $fetch('/products', {
      method: 'POST',
      body: { title: 'New Product', price: 100 }
    })
    console.log('Created:', newProduct)
  } catch (err) {
    // Note: for manual $fetch, you might want a separate helper
    // or use useApi with immediate: false (available in useFetch/useAsyncData)
  }
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="useApi Usage Example"
      description="This page demonstrates how to use the custom useApi composable."
    />

    <UPageSection title="Fetch List">
      <div
        v-if="loading"
        class="flex items-center gap-2"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="animate-spin"
        />
        Loading...
      </div>

      <div
        v-else-if="error"
        class="p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg"
      >
        <p>Error: {{ error.message }}</p>
        <UButton
          color="error"
          variant="soft"
          class="mt-2"
          @click="refresh"
        >
          Retry
        </UButton>
      </div>

      <div
        v-else
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <UCard
          v-for="item in data"
          :key="item.id"
        >
          <template #header>
            <h3 class="font-bold">
              {{ item.title }}
            </h3>
          </template>
          <p class="text-sm text-gray-500">
            {{ item.description }}
          </p>
          <template #footer>
            <span class="font-mono font-bold">${{ item.price }}</span>
          </template>
        </UCard>
      </div>
    </UPageSection>

    <UPageSection title="Watch & Lazy Fetch">
      <div class="flex items-center gap-4 mb-4">
        <UInput
          v-model="productId"
          type="number"
          label="Product ID"
        />
        <UButton @click="refreshProduct">
          Refresh Single
        </UButton>
      </div>

      <UCard v-if="product">
        <pre class="text-xs">{{ product }}</pre>
      </UCard>
    </UPageSection>
  </UContainer>
</template>
