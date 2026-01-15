import type { OrderPayload, OrderResponse } from '~/types/order.types'

export const OrderService = {
  createOrder(payload: OrderPayload) {
    return useApi<OrderResponse>('/v1/_c/orders', {
      method: 'POST',
      body: payload
    })
  }
}
