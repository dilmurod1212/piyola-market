import type { ProductsResponse, Product } from '~/types/product.types'

export const ProductService = {
  getProducts(params: any = {}) {
    return useApi<ProductsResponse>('/v1/_c/products', {
      query: params
    })
  },
  getProduct(slug: string) {
    return useApi<{ data: Product }>(`/v1/_c/products/${slug}`)
  }
}
