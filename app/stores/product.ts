import { defineStore } from 'pinia'
import type { Product, ProductSku } from '~/types/product.types'

export const useProductStore = defineStore('Product', () => {
  const currentSku = ref<ProductSku | null>(null)
  const product = ref<Product | null>(null)

  const setProduct = (data: Product): void => {
    product.value = data
  }
  const setProductSku = (data: ProductSku): void => {
    currentSku.value = data
  }
  return {
    currentSku,
    product,
    setProduct,
    setProductSku
  }
})
