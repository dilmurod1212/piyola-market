import type { Product, ProductSku } from './product.types'

export interface CartItem {
  id: number // product_id or sku_id depending on implementation
  product: Product
  sku: ProductSku
  quantity: number
}

export interface CartState {
  items: CartItem[]
}
