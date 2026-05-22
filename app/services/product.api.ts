import type { ProductsResponse, Product, ProductCalculation, IFilterOptions, IGlobalSearchResult } from '~/types/product.types'
import type { IProductReview } from '~/types/review.types'
import type { IApiResponse } from '~/types/common.types'

export const ProductService = {
  getReview(slug: string, params?: any) {
    return useApi<IApiResponse<IProductReview>>(`/v1/_c/products/${slug}/reviews`, {
      query: params
    })
  },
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
  calculateProduct(amount: number, provider = 'uzum'): ProductCalculation {
    const { getAll } = useInstallment()
    return getAll(amount)

    // return useApi<ProductCalculation>(`/v1/_c/products/calc`, {
    //   query: {
    //     amount,
    //     provider
    //   }
    // })
  },
  getFilterOptions(categoryId?: number) {
    return useApi<IFilterOptions>('/v1/_c/products/filter-options', {
      query: {
        category_id: categoryId
      }
    })
  },
  search(query: string) {
    return useApi<IGlobalSearchResult>('/v1/_c/search', {
      query: { query }
    })
  }
}
