import type { Banner, Category, Product } from '~/types/other.types'
import { defineStore } from 'pinia'
import { CommonService } from '~/services/common.api'
import { ProductService } from '~/services/product.api'

export const useCommonStore = defineStore('common', () => {
  const banners = ref<Banner[]>([])
  const categories = ref<Category[]>([])
  const bannersLoading = ref(true)
  const categoriesLoading = ref(true)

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
      const data = await CommonService.getCategories({ limit: 6 })
      if (data) {
        categories.value = data
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    } finally {
      categoriesLoading.value = false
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
    fetchBanners,
    fetchCategories,
    fetchProducts
  }
})
