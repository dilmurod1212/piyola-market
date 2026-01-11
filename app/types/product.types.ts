// ---------- Shared ----------
import type { PaginatedResponse } from '~/types/core.types'

export interface LocaleText {
  uz: string
  ru: string
  en: string
}

// ---------- Category ----------
export interface Category {
  id: number
  name: LocaleText
  image: string
  parent_id: number | null
  is_active: boolean
  order: number
  created_at: string
  updated_at: string
}

// ---------- Brand ----------
export interface Brand {
  id: number
  name: string
  image: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// ---------- SKU ----------
export interface ProductSku {
  id: number
  product_id: number
  sku: string | null
  price: string
  sale_price: string | null
  discount: string | null
  discount_type: 'fixed' | 'percent' | string
  count: number
  main_image: string | null
  images: string[] | null
  created_at: string
  updated_at: string
}

// ---------- Product ----------
export interface Product {
  id: number
  category_id: number
  brand_id: number
  name: LocaleText
  description: LocaleText
  short_description: LocaleText
  main_image: string
  type: 'simple' | 'variable' | string
  is_active: boolean
  is_bonus: boolean
  created_at: string
  updated_at: string

  product_images: string[]
  characteristics: unknown[] // can be typed later
  badges: unknown[] // can be typed later

  category: Category
  brand: Brand
  skus: ProductSku[]
}
export type ProductsResponse = PaginatedResponse<Product>
