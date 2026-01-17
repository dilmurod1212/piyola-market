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

  getCategory(slug: string) {
    return useApi<Category>(`/v1/_c/categories/by-slug/`, {
      query: { slug }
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
  }
}
