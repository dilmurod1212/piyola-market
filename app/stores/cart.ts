import { defineStore } from 'pinia'
import type { CartItem, CartState, CartResponse } from '~/types/cart.types'
import type { Product, ProductSku } from '~/types/product.types'
import { CartService } from '~/services/cart.api'

export const useCartStore = defineStore('cart', {
  state: (): CartState & { isLoading: boolean } => ({
    items: [],
    isLoading: false
  }),

  getters: {
    totalItems: (state) => state.items.reduce((acc, item) => acc + item.quantity, 0),
    totalPrice: (state) => state.items.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0),
    isInCart: (state) => (skuId: number) => state.items.some(item => item.product_sku_id === skuId),
    getItem: (state) => (skuId: number) => state.items.find(item => item.product_sku_id === skuId)
  },

  actions: {
    async addItem(product: Product, sku: ProductSku) {
      const existing = this.getItem(sku.id)
      const newQuantity = existing ? existing.quantity + 1 : 1

      try {
        await CartService.updateCart(sku.id, newQuantity)
        await this.fetchCart() // Refresh to get full data from backend
      } catch (err) {
        console.error('Failed to add item to cart:', err)
      }
    },

    async removeItem(skuId: number) {
      try {
        await CartService.updateCart(skuId, 0)
        await this.fetchCart()
      } catch (err) {
        console.error('Failed to remove item from cart:', err)
      }
    },

    async updateQuantity(skuId: number, quantity: number) {
      try {
        await CartService.updateCart(skuId, Math.max(0, quantity))
        await this.fetchCart()
      } catch (err) {
        console.error('Failed to update quantity:', err)
      }
    },

    async fetchCart() {
      this.isLoading = true
      try {
        const res = await CartService.getCart() as CartResponse
        this.items = res?.items || []
      } catch (err) {
        console.error('Failed to fetch cart:', err)
        this.items = []
      } finally {
        this.isLoading = false
      }
    },

    clearCart() {
      this.items = []
    }
  }
})
