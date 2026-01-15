export const CartService = {
  updateCart(skuId: number, quantity: number) {
    const { getOrGenerateSessionId } = useSession()
    return useApi('/v1/_c/cart', {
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
  getCart() {
    const { getOrGenerateSessionId } = useSession()
    return useApi<any>('/v1/_c/cart', {
      headers: {
        'X-Session-Id': getOrGenerateSessionId()
      }
    })
  }
}
