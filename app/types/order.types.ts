import type { LocaleText } from './core.types'
import type { ProductSku } from '~/types/product.types'

export interface IPromoCode {
  valid: boolean
  promo_code: {
    id: number
    code: string
    type: string
    value: string
  }
  calculation: {
    original_amount: number
    discount: number
    total: number
  }
}

export interface OrderProduct {
  product_id: number
  product_sku_id: number
  quantity: number
}

interface OrderProductResponse {
  id: number
  category_id: number
  brand_id: number
  name: {
    uz: string
    ru: string
    en: string
  }
  description: {
    uz: string
    ru: string
    en: string
  }
  short_description: {
    uz: string
    ru: string
    en: string
  }
  main_image: string
  type: 'simple'
  is_active: boolean
  created_at: string
  updated_at: string
  product_images: string[]
  is_bonus: boolean
  characteristics: []
  slug: string
  rating: string
  reviews_count: null
}

export interface OrderPayload {
  phone: string
  sale_type: 'online' | string
  payment_type: 'installment' | 'cash' | 'card' | string
  delivery_price: number
  payment_provider_id: number
  installment_months?: number
  region_id: number | null
  district_id: number | null
  full_name: string
  products: OrderProduct[]
  promo_code?: string | null
}

export interface OrderResponse {
  id: number
  total_amount: string
  status: string
  created_at: string
  payment_url?: string
}

interface OrderStatus {
  id: number
  scope_id: number
  code: string
  title: {
    en: string
    ru: string
    uz: string
  }
  title_b2c: {
    en: string
    ru: string
    uz: string
  }
  color: string
  text_color: string
  bg_color: string
  icon: string
  is_final: boolean
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
  description: {
    en: string
    ru: string
    uz: string
  }
}
export interface IOrderCreateResponse {
  id: number
  user_id: number
  buyer_id: number

  region_id: number
  district_id: number
  address: string
  full_name: string

  total_amount: number
  delivery_price: number

  promo_code_id: number | null

  sale_type: 'online' | 'offline'
  payment_type: 'installment' | 'online_payment' | 'cash' | 'card'
  payment_provider_id: number

  installment_months: number | null

  current_status: 'order_placed' | string
  manager_status: 'pending' | 'approved' | 'rejected' | string
  payment_status: 'unpaid' | 'paid' | 'failed' | string
  delivery_status: 'pending' | 'delivered' | string

  has_limit: boolean
  is_enough_limit: boolean
  uzum_contract_confirm_client_url: string
  uzum_contract_confirm_client: boolean
  uzum_contract_number: number
  kpi_value: number | null

  client_status_text: string
  admin_status_text: string

  created_by: number

  created_at: string
  updated_at: string

  items: IOrderItem[]
  status?: OrderStatus
}

export interface IOrderItem {
  id: number
  order_id: number
  product_id: number
  product_sku_id: number

  quantity: number
  price: string
  total_price: string

  attributes: string // JSON string "[]"
  is_bonus: boolean

  created_at: string
  updated_at: string

  product?: OrderProductResponse
  sku: ProductSku
}

export interface IOrderDetail {
  id: number
  user_id: number
  buyer_id: number

  total_amount: string
  delivery_price: string

  promo_code_id: number | null

  current_status: string
  payment_status: string
  delivery_status: string
  manager_status: string

  payment_type: 'installment' | 'cash' | 'card'
  sale_type: 'online' | 'offline'
  site_sale_type: string | null

  manager_id: number | null
  seller_id: number | null
  delivery_man_id: number | null

  created_by: number

  created_at: string
  updated_at: string
  deleted_at: string | null

  kpi_value: number | null

  installment_provider: string | null
  installment_months: number | null
  payment_provider_id: number | null

  has_limit: boolean
  is_enough_limit: boolean
  installment_provider_error: string | null

  uzum_contract_number: string | null
  uzum_contract_confirm_admin: boolean
  uzum_contract_confirm_client: boolean
  uzum_contract_confirm_client_url: string | null
  uzum_contract_confirm_client_act: string | null
  uzum_log: any | null
  uzum_contract_status: string | null
  uzum_contract_confirm_user_id: number | null

  region_id: number
  district_id: number
  address: string
  full_name: string

  client_status_text: string
  admin_status_text: string

  // items: IOrderDetailItem[]
  // status_history: IOrderStatusHistory[]
  // delivery_man: IDeliveryMan | null
  // status: OrderStatus
}

export interface IPaymentLinkResponse {
  status: string
  data: {
    name: string
    currency: string
    amount: string
    logo: string
    url: string
    method: string
  }
}
