import type { LocaleText } from './core.types'

export interface OrderItem {
  product_sku_id: number
  quantity: number
  price: number
}

export interface OrderPayload {
  full_name: string
  phone: string
  region_id: number | null
  district_id: number | null
  address: string
  payment_method: 'click' | 'payme' | 'uzum' | 'installment' | string
  items: OrderItem[]
  installment?: {
    active: boolean
    duration: number | null
    monthly_payment: number
  }
}

export interface OrderResponse {
  id: number
  total_amount: string
  status: string
  created_at: string
  payment_url?: string
}
