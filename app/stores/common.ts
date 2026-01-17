import type { Banner, Category, Brand } from '~/types/other.types'
import { defineStore } from 'pinia'
import { CommonService } from '~/services/common.api'
import { ProductService } from '~/services/product.api'

export const useCommonStore = defineStore('common', () => {
  const banners = ref<Banner[]>([])
  const categories = ref<Category[]>([])
  const bannersLoading = ref(true)
  const categoriesLoading = ref(true)
  const brands = ref<Brand[]>([])

  const separateBanners = computed(() => banners.value.length ? banners.value.find(banner => banner.is_active && banner.type === 'site_ad') : null)
  const fetchBanners = async () => {
    if (banners.value.length) {
      bannersLoading.value = false
      return
    }
    bannersLoading.value = true
    try {
      const data = await CommonService.getBanners()
      if (data) {
        banners.value = data
      }
    } catch (error) {
      console.error('Failed to fetch banners:', error)
    } finally {
      bannersLoading.value = false
    }
  }

  const fetchCategories = async () => {
    if (categories.value.length) {
      categoriesLoading.value = false
      return
    }
    categoriesLoading.value = true
    try {
      const data = await CommonService.getCategories({ limit: 6, tree: true })
      if (data) {
        categories.value = data
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    } finally {
      categoriesLoading.value = false
    }
  }

  const fetchBrands = async () => {
    if (brands.value.length) return
    try {
      const data = await CommonService.getBrands()
      if (data) {
        brands.value = data
      }
    } catch (error) {
      console.error('Failed to fetch brands:', error)
    }
  }

  const fetchProducts = async (params: any = {}) => {
    try {
      const data = await ProductService.getProducts(params)
      return data?.data || []
    } catch (error) {
      console.error('Failed to fetch products:', error)
      return []
    }
  }

  return {
    banners,
    categories,
    bannersLoading,
    categoriesLoading,
    separateBanners,
    fetchBanners,
    fetchCategories,
    getCategoryBySlug: computed(() => (slug: string) => {
      const findCategory = (cats: Category[]): Category | undefined => {
        for (const cat of cats) {
          if (cat.slug === slug) return cat
          if (cat.children?.length) {
            const found = findCategory(cat.children)
            if (found) return found
          }
        }
      }
      return findCategory(categories.value)
    }),
    fetchProducts,
    brands,
    fetchBrands
  }
})
