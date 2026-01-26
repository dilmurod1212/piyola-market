<script setup lang="ts">
import type { Product, ProductSku, ProductCalculation } from '~/types/product.types'

const props = defineProps<{
  product: Product
  calculations?: ProductCalculation
}>()

const emit = defineEmits<{
  (e: 'update:sku', sku: ProductSku): void
  (e: 'open-specs'): void
}>()

const { locale } = useI18n()

const selectedSku = ref<ProductSku | undefined>(props.product.skus?.[0])

// Emit default immediately on mount
onMounted(() => {
  if (selectedSku.value) {
    emit('update:sku', selectedSku.value)
  }
})

// Watch for changes from Selector
watch(selectedSku, (newSku) => {
  if (newSku) {
    emit('update:sku', newSku)
  }
})
</script>

<template>
  <div class="flex flex-col gap-2 mt-2">
    <!-- Variant Selector -->
    <MobileProductVariants
      v-model="selectedSku"
      :product="product"
    />
  </div>
</template>
