import type { Banner, Category, Brand } from '~/types/other.types'
import type { Product } from '~/types/product.types'
import { defineStore } from 'pinia'
import { CommonService } from '~/services/common.api'
import { ProductService } from '~/services/product.api'

export const useCommonStore = defineStore('common', () => {
  const banners = ref<Banner[]>([])
  const categories = ref<Category[]>([])
  const brands = ref<Brand[]>([])
  const favorites = ref<Product[]>([])
  const loadingUrl = ref<Set<string>>(new Set())
  const avatars = ref({
    dove: '/avatars/Dove.webp',
    panda: '/avatars/Panda.webp',
    eagle: '/avatars/Eagle.webp',
    fullMoonFace: '/avatars/FullMoonFace.webp',
    newMoonFace: '/avatars/NewMoonFace.webp',
    bear: '/avatars/Bear.webp',
    hamster: '/avatars/Hamster.webp',
    alien: '/avatars/Alien.webp',
    babyChick: '/avatars/BabyChick.webp',
    collision: '/avatars/Collision.webp',
    fire: '/avatars/Fire.webp'
  })

  const bannersLoading = ref(true)
  const categoriesLoading = ref(true)
  const favoritesLoading = ref(false)

  const favoriteIds = computed(() => new Set(favorites.value.map(p => p.id)))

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

  const fetchFavorites = async () => {
    favoritesLoading.value = true
    try {
      const res = await CommonService.getFavorites()
      // The API response might be { data: [...] } or [...] depending on API.
      // Based on Step 595 user edit: `favorites.value = res || []`.
      // Based on Step 586 I used `res?.data`.
      // I will trust existing services pattern. CommonService often modifies response structure via `useApi`.
      // `getFavorites` uses `useApi<any>`.
      // If `useApi` returns `data`.
      // I will assume standard response but handle both or check user snippet 595.
      // User snippet 595: `favorites.value = res || []`.
      // I will follow that.
      favorites.value = res?.data || res || []
    } catch (error) {
      console.error('Failed to fetch favorites:', error)
    } finally {
      favoritesLoading.value = false
    }
  }

  const toggleFavorite = async (product: Product) => {
    const isFav = favoriteIds.value.has(product.id)
    if (isFav) {
      favorites.value = favorites.value.filter(p => p.id !== product.id)
    } else {
      favorites.value.push(product)
    }

    try {
      await CommonService.addFavorite(product.id)
    } catch (e) {
      console.error(e)
      if (isFav) favorites.value.push(product)
      else favorites.value = favorites.value.filter(p => p.id !== product.id)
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
    loadingUrl,
    fetchBrands,
    avatars,
    favorites,
    favoritesLoading,
    favoriteIds,
    fetchFavorites,
    toggleFavorite
  }
})
