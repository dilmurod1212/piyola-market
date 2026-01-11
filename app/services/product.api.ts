import type { ProductsResponse } from '~/types/product.types'

export const ProductService = {
  getProducts(params: any = {}) {
    return useApi<ProductsResponse>('/v1/_c/products', {
      query: params
    })
  }
}
