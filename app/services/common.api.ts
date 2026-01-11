import type { Banner, Category } from '~/types/other.types'

export const CommonService = {
  getBanners() {
    return useApi<Banner[]>('/v1/_c/banners')
  },

  getCategories(params: any = {}) {
    return useApi<Category[]>('/v1/_c/categories', {
      query: params
    })
  }
}
