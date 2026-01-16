import type { OrderPayload, OrderResponse } from '~/types/order.types'

export const OrderService = {
  createOrder(payload: OrderPayload) {
    return useApi<OrderResponse>('/v1/_c/orders', {
      method: 'POST',
      body: payload
    })
  },
  createContract(payload: { order_id: number, callback: string }) {
    return useApi<{ redirect_url: string }>('/v1/_c/order/create-contract', {
      method: 'POST',
      body: payload
    })
  }
}
