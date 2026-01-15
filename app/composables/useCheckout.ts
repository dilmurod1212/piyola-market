import type { CheckoutPayload } from '~/types/cart.types'

export const useCheckout = () => {
  const STORAGE_KEY = 'checkout_payload'

  const saveCheckoutPayload = (payload: CheckoutPayload) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }

  const getCheckoutPayload = (): CheckoutPayload | null => {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return null
    try {
      return JSON.parse(data) as CheckoutPayload
    } catch (e) {
      console.error('Failed to parse checkout payload', e)
      return null
    }
  }

  const clearCheckoutPayload = () => {
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    saveCheckoutPayload,
    getCheckoutPayload,
    clearCheckoutPayload
  }
}
