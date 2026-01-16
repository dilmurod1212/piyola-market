import type { OrderPayload, OrderResponse } from '~/types/order.types'

export const PaymentApi = {
  paymentProviders() {
    return useApi<OrderResponse>('/v1/_c/payment-providers')
  }
}
