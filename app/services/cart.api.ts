import type { CartResponse } from '~/types/cart.types'

export const CartService = {
  updateCart(skuId: number, quantity: number) {
    const { getOrGenerateSessionId } = useSession()
    return useApi<CartResponse>('/v1/_c/cart', {
      method: 'PUT',
      headers: {
        'X-Session-Id': getOrGenerateSessionId()
      },
      body: {
        product_sku_id: skuId,
        quantity
      }
    })
  },
  deleteItem(id: number) {
    const { getOrGenerateSessionId } = useSession()
    return useApi<any>(`/v1/_c/cart/${id}`, {
      method: 'DELETE',
      headers: {
        'X-Session-Id': getOrGenerateSessionId()
      }
    })
  },
  clearCart() {
    const { getOrGenerateSessionId } = useSession()
    return useApi<any>(`/v1/_c/cart`, {
      method: 'DELETE',
      headers: {
        'X-Session-Id': getOrGenerateSessionId()
      }
    })
  },
  getCart() {
    const { getOrGenerateSessionId } = useSession()
    return useApi<any>('/v1/_c/cart', {
      headers: {
        'X-Session-Id': getOrGenerateSessionId()
      }
    })
  }
}
