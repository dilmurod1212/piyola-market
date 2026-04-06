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

// ---------- Characteristic ----------
export interface ProductCharacteristic {
  label: LocaleText
  title: LocaleText
}

// ---------- Attributes (for Variable Products) ----------
export interface ProductAttribute {
  id: number
  name: LocaleText
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProductAttributeItem {
  id: number
  attribute_id: number
  name: LocaleText
  color?: string | null
  created_at: string
  updated_at: string
}

export interface SkuAttribute {
  id: number
  product_sku_id: number
  attribute_id: number
  attribute_item_id: number
  created_at: string
  updated_at: string
  attribute: ProductAttribute
  item: ProductAttributeItem
}

// ---------- SKU ----------
export interface ProductSku {
  id: number
  product_id: number
  sku: string | null
  price: string
  sale_price: string | null
  discount: string | null
  discount_type: 'fixed' | 'percentage'
  count: number
  main_image: string | null
  images: string[] | null
  created_at: string
  updated_at: string
  attributes?: SkuAttribute[]
}

// ---------- Product ----------

export interface IProductBadge {
  id: number
  name: {
    uz: string
    ru: string
    en: string
  }
  text_color: string
  bg_color: string
  is_active: boolean
  created_at: string
  updated_at: string
  icon: string | null
  pivot: {
    product_id: number
    product_badge_id: number
  }
}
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
  is_original: boolean
  created_at: string
  updated_at: string
  slug: string | null
  rating: string
  reviews_count: number
  product_images: string[]
  characteristics: ProductCharacteristic[]
  badges: IProductBadge[] // can be typed later
  category: Category
  brand: Brand
  skus: ProductSku[]
}
export type ProductsResponse = PaginatedResponse<Product>

// ---------- Calculation ----------
export interface PaymentProvider {
  name: LocaleText
  code: string
  logo: string
}

export interface CalculationPeriod {
  period: number
  commission_percentage: number
  base_amount: number
  commission_amount: number
  total_amount: number
  monthly_payment: number
  commission_percent: number
}

export interface ProductCalculation {
  // provider: PaymentProvider
  calculations: CalculationPeriod[]
}

export interface IFilterOptions {
  price_range: {
    min: string
    max: string
  }

  categories: ICategory[]

  brands: IBrand[]

  badges: IBadge[]

  attributes: IFilterAttribute[]
}

export interface IFilterAttribute {
  id: number
  name: ILocalizedText
  slug?: string // Optional as it might be missing in JSON
  items: IFilterAttributeItem[]
}

export interface IFilterAttributeItem {
  id: number
  attribute_id: number
  name: ILocalizedText
  color?: string | null
  created_at?: string
  updated_at?: string
}

/* ------------------ Categories ------------------ */
export interface ICategory {
  id: number
  name: ILocalizedText
  image: string
  parent_id: number | null
  is_active: boolean
  order: number
  created_at: string
  updated_at: string
  slug: string
  products_count: number
  children: ICategoryChild[]
}

export interface ICategoryChild {
  id: number
  name: ILocalizedText
  image: string
  parent_id: number
  is_active: boolean
  order: number
  created_at: string
  updated_at: string
  slug: string
  products_count: number
}

/* ------------------ Brands ------------------ */
export interface IBrand {
  id: number
  name: string
  image: string
  is_active: boolean
  created_at: string
  updated_at: string
  products_count: number
}

/* ------------------ Badges ------------------ */
export interface IBadge {
  id: number
  name: ILocalizedText
  text_color: string
  bg_color: string
  is_active: boolean
  created_at: string
  updated_at: string
  icon: string | null
  products_count: number
}

/* ------------------ Shared ------------------ */
export interface ILocalizedText {
  uz: string
  ru: string
  en: string
}

// ---------- Search ----------
export interface IGlobalSearchItem {
  id: number
  name: LocaleText
  type: string
  image: string
  price?: string
  slug?: string // Optional, fallback to ID if missing
  parent_slug?: string
}

export interface IGlobalSearchResult {
  brands: IGlobalSearchItem[]
  products: IGlobalSearchItem[]
  categories: IGlobalSearchItem[]
}
