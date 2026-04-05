import type { CartResponse } from '~/types/cart.types'

export const CartService = {
  updateCart(skuId: number, quantity: number) {
    return useApi<CartResponse>('/v1/_c/cart', {
      method: 'PUT',
      body: {
        product_sku_id: skuId,
        quantity
      }
    })
  },
  deleteItem(id: number) {
    return useApi<any>(`/v1/_c/cart/${id}`, {
      method: 'DELETE'
    })
  },
  clearCart() {
    return useApi<any>(`/v1/_c/cart`, {
      method: 'DELETE'
    })
  },
  getCart() {
    return useApi<any>('/v1/_c/cart')
  }
}
