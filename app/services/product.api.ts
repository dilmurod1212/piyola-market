import type { ProductsResponse, Product, ProductCalculation, IFilterOptions } from '~/types/product.types'

export const ProductService = {
  getProducts(params: any = {}) {
    return useApi<ProductsResponse>('/v1/_c/products', {
      query: params
    })
  },
  getProduct(slug: string) {
    return useApi<{ data: Product }>(`/v1/_c/products/${slug}`)
  },
  getRandomProducts(categoryId: number) {
    return useApi<ProductsResponse>('/v1/_c/products/random', {
      query: { category_id: categoryId }
    })
  },
  getSimilarProducts(id: number) {
    return useApi<ProductsResponse>(`/v1/_c/products/${id}/similar`, {
      query: { limit: 5 }
    })
  },
  calculateProduct(amount: number, provider = 'uzum') {
    return useApi<ProductCalculation>(`/v1/_c/products/calc`, {
      query: {
        amount,
        provider
      }
    })
  },
  getFilterOptions() {
    return useApi<IFilterOptions>('/v1/_c/products/filter-options')
  }
}
