import type { CartResponse } from '~/types/cart.types'

export const CartService = {
  updateCart(skuId: number, quantity: number) {
    const { getOrGenerateSessionId } = import.meta.client ? useSession() : {}
    return useApi<CartResponse>('/v1/_c/cart', {
      method: 'PUT',
      headers: {
        'X-Session-Id': getOrGenerateSessionId && getOrGenerateSessionId()
      },
      body: {
        product_sku_id: skuId,
        quantity
      }
    })
  },
  deleteItem(id: number) {
    const { getOrGenerateSessionId } = import.meta.client ? useSession() : {}
    return useApi<any>(`/v1/_c/cart/${id}`, {
      method: 'DELETE',
      headers: {
        'X-Session-Id': getOrGenerateSessionId && getOrGenerateSessionId()
      }
    })
  },
  clearCart() {
    const { getOrGenerateSessionId } = import.meta.client ? useSession() : {}
    return useApi<any>(`/v1/_c/cart`, {
      method: 'DELETE',
      headers: {
        'X-Session-Id': getOrGenerateSessionId && getOrGenerateSessionId()
      }
    })
  },
  getCart() {
    const { getOrGenerateSessionId } = import.meta.client ? useSession() : {}
    return useApi<any>('/v1/_c/cart', {
      headers: {
        'X-Session-Id': getOrGenerateSessionId && getOrGenerateSessionId()
      }
    })
  }
}
