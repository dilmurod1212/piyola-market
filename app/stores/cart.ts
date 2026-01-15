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
    totalItems: state => state.items.reduce((acc, item) => acc + item.quantity, 0),
    totalPrice: state => state.items.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0),
    isInCart: state => (skuId: number) => state.items.some(item => item.product_sku_id === skuId),
    getItem: state => (skuId: number) => state.items.find(item => item.product_sku_id === skuId)
  },

  actions: {
    async addItem(product: Product, sku: ProductSku) {
      const existing = this.getItem(sku.id)
      const newQuantity = existing ? existing.quantity + 1 : 1

      try {
        const res = await CartService.updateCart(sku.id, newQuantity)
        this.items = res?.items || []
      } catch (err) {
        console.error('Failed to add item to cart:', err)
      }
    },

    async removeItem(skuId: number) {
      const item = this.getItem(skuId)
      if (!item) return

      try {
        await CartService.deleteItem(item.id)
        await this.fetchCart()
      } catch (err) {
        console.error('Failed to remove item from cart:', err)
      }
    },

    async updateQuantity(skuId: number, quantity: number) {
      if (quantity <= 0) {
        await this.removeItem(skuId)
        return
      }

      try {
        const res = await CartService.updateCart(skuId, quantity)
        this.items = res?.items || []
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
