import { defineStore } from 'pinia'
import type { CartItem, CartState } from '~/types/cart.types'
import type { Product, ProductSku } from '~/types/product.types'
import { CartService } from '~/services/cart.api'
import { useAuthStore } from '~/stores/auth'

export const useCartStore = defineStore('cart', {
  state: (): CartState => ({
    items: []
  }),

  getters: {
    totalItems: (state) => state.items.reduce((acc, item) => acc + item.quantity, 0),
    isInCart: (state) => (skuId: number) => state.items.some(item => item.sku.id === skuId),
    getItem: (state) => (skuId: number) => state.items.find(item => item.sku.id === skuId)
  },

  actions: {
    syncWithBackend(skuId: number, quantity: number) {
      const authStore = useAuthStore()
      if (authStore.user || useCookie('auth_token').value) {
        CartService.updateCart(skuId, quantity).catch(err => {
          console.error('Failed to sync cart with backend:', err)
        })
      }
    },

    addItem(product: Product, sku: ProductSku) {
      const existing = this.items.find(item => item.sku.id === sku.id)
      let newQuantity = 1

      if (existing) {
        existing.quantity++
        newQuantity = existing.quantity
      } else {
        this.items.push({
          id: sku.id,
          product,
          sku,
          quantity: 1
        })
      }

      this.syncWithBackend(sku.id, newQuantity)
    },

    removeItem(skuId: number) {
      const index = this.items.findIndex(item => item.sku.id === skuId)
      if (index !== -1) {
        this.items.splice(index, 1)
        this.syncWithBackend(skuId, 0)
      }
    },

    updateQuantity(skuId: number, quantity: number) {
      const item = this.items.find(item => item.sku.id === skuId)
      if (item) {
        item.quantity = Math.max(0, quantity)
        this.syncWithBackend(skuId, item.quantity)

        if (item.quantity === 0) {
          this.removeItem(skuId)
        }
      }
    },

    async fetchCart() {
      const authStore = useAuthStore()
      // We always fetch if session ID exists, as per latest requirements
      try {
        const res = await CartService.getCart()
        // The backend returns a wrapper object with an 'items' array
        const rawItems = res?.items || res?.data?.items || []

        if (Array.isArray(rawItems)) {
          this.items = rawItems.map((item: any) => ({
            id: item.product_sku_id,
            quantity: item.quantity,
            sku: item.product_sku,
            product: item.product_sku?.product
          }))
        } else {
          this.items = []
        }
      } catch (err) {
        console.error('Failed to fetch cart:', err)
      }
    },

    clearCart() {
      this.items = []
    }
  }
})
