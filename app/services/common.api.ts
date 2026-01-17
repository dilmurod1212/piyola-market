import type { Banner, Category, Brand } from '~/types/other.types'
import type { District, Region, PaymentProvider } from '~/types/common.types'

export const CommonService = {
  getBanners() {
    return useApi<Banner[]>('/v1/_c/banners')
  },

  getBrands() {
    return useApi<Brand[]>('/v1/_c/brands')
  },

  getCategories(params: any = {}) {
    return useApi<Category[]>('/v1/_c/categories', {
      query: params
    })
  },

  getCategory(slug: string, tree?: boolean) {
    return useApi<Category>(`/v1/_c/categories/by-slug/`, {
      query: { slug, tree }
    })
  },

  getCategoryById(id: number | string) {
    return useApi<Category>(`/v1/_c/categories/${id}`, {
      query: {
        with_items: true
      }
    })
  },

  getRegions() {
    return useApi<Region[]>('/v1/_c/regions')
  },

  getDistricts(regionId: number) {
    return useApi<District[]>('/v1/_c/districts', {
      query: { region_id: regionId }
    })
  },

  getPaymentProviders() {
    return useApi<PaymentProvider[]>('/v1/_c/payment-providers')
  },

  getFavorites() {
    const sessionId = useCookie('session_id').value
    return useApi<any>('/v1/_c/favorites', {
      query: { session_id: sessionId }
    })
  },

  addFavorite(productId: number) {
    const sessionId = useCookie('session_id').value
    return useApi<any>('/v1/_c/favorites', {
      method: 'POST',
      query: {
        session_id: sessionId,
        product_id: productId
      }
    })
  }
}
