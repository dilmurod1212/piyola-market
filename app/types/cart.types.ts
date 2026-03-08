import type { Product, ProductSku } from './product.types'

export interface CartItem {
  id: number // this is the record id in the cart_items table
  cart_id: number
  product_sku_id: number
  quantity: number
  price: string
  created_at: string
  updated_at: string
  product_sku: ProductSku & { product: Product }
}

export interface CartState {
  items: CartItem[]
}

export interface CartResponse {
  id: number
  session_id: string
  user_id: number | null
  created_at: string
  updated_at: string
  items: CartItem[]
}

export interface CheckoutPayload {
  items: CartItem[]
  promoCode?: string | null
  paymentType?: string | null
  installment: {
    active: boolean
    duration: number | null
  }
}
