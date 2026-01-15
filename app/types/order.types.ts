import type { LocaleText } from './core.types'

export interface OrderProduct {
  product_id: number
  product_sku_id: number
  quantity: number
}

export interface OrderPayload {
  sale_type: 'online' | string
  payment_type: 'installment' | 'cash' | 'card' | string
  delivery_price: number
  payment_provider_id: number
  installment_months?: number
  region_id: number | null
  district_id: number | null
  address: string
  full_name: string
  products: OrderProduct[]
}

export interface OrderResponse {
  id: number
  total_amount: string
  status: string
  created_at: string
  payment_url?: string
}
