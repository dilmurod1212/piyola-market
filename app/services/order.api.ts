import type { IOrderCreateResponse, IOrderDetail, IPaymentLinkResponse, IPromoCode, OrderPayload } from '~/types/order.types'
import type { IApiResponse } from '~/types/common.types'

export const OrderService = {
  createOrder(payload: OrderPayload, query?: any) {
    return useApi<IOrderCreateResponse>('/v1/_c/orders', {
      method: 'POST',
      body: payload,
      params: query
    })
  },
  createContract(payload: { order_id: number, callback: string }) {
    return useApi<{ redirect_url: string }>('/v1/_c/order/create-contract', {
      method: 'POST',
      body: payload
    })
  },
  getOrders(params: any = {}) {
    return useApi<IApiResponse<IOrderCreateResponse>>(`/v1/_c/orders`, {
      query: params
    })
  },
  getMyOrder(id: string) {
    return useApi<IOrderDetail>(`/v1/_c/orders/${id}`)
  },
  updateContract(payload: { order_id: number }) {
    return useApi('/v1/_c/order/update-contract', {
      method: 'POST',
      body: payload
    })
  },
  checkPromoCode(payload: { code: string | null, amount: number }) {
    return useApi<IPromoCode>('/v1/promo-codes/check', {
      method: 'POST',
      body: payload
    })
  },
  generateLink(payload: { order_id: number, payment_provider_id: number, return_url: string }) {
    return useApi<IPaymentLinkResponse>('/v1/_c/order/generate-link', {
      method: 'POST',
      body: payload
    })
  }
}
