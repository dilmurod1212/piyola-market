import { defineStore } from 'pinia'
import type { Product, ProductSku } from '~/types/product.types'
import { CommonService } from '~/services/common.api'
import type { PaymentProvider } from '~/types/common.types'

export const useProductStore = defineStore('Product', () => {
  const currentSku = ref<ProductSku | null>(null)
  const product = ref<Product | null>(null)
  const providers = ref<PaymentProvider[]>()

  const providerLoading = ref<boolean>(false)

  const getProviders = async (showInstallmentProvider?: boolean) => {
    try {
      providerLoading.value = true
      const data = await CommonService.getPaymentProviders()
      if (showInstallmentProvider) providers.value = data
      else providers.value = data.filter(provider => provider.code !== 'uzum')
    } finally {
      providerLoading.value = false
    }
  }
  const setProduct = (data: Product): void => {
    product.value = data
  }
  const setProductSku = (data: ProductSku): void => {
    currentSku.value = data
  }
  return {
    currentSku,
    product,
    providers,
    providerLoading,
    getProviders,
    setProduct,
    setProductSku
  }
})
