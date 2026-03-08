import { defineStore } from 'pinia'
import type { CartState, CartResponse } from '~/types/cart.types'
import type { Product, ProductSku } from '~/types/product.types'
import { CartService } from '~/services/cart.api'

export const useCartStore = defineStore('cart', {
  state: (): CartState & { isLoading: boolean, addLoading: boolean, count: number } => ({
    items: [],
    isLoading: false,
    addLoading: false,
    count: 0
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
        this.addLoading = true
        const res = await CartService.updateCart(sku.id, newQuantity)
        this.items = res?.items || []
        this.count = res.items.length
      } finally {
        this.addLoading = false
      }
    },

    async removeItem(skuId: number) {
      const item = this.getItem(skuId)
      if (!item) return

      await CartService.deleteItem(item.id)
      await this.fetchCart()
    },

    async updateQuantity(skuId: number, quantity: number, loadingUrl?: string) {
      if (quantity <= 0) {
        await this.removeItem(skuId)
        return
      }

      const common = useCommonStore()
      try {
        if (loadingUrl)
          common.loadingUrl.add(loadingUrl)
        const res = await CartService.updateCart(skuId, quantity)
        this.items = res?.items || []
      } finally {
        if (loadingUrl)
          common.loadingUrl.delete(loadingUrl)
      }
    },

    async fetchCart() {
      this.isLoading = true
      try {
        const res = await CartService.getCart() as CartResponse
        this.items = res?.items || []
        this.count = res.items.length
      } catch (err) {
        this.items = []
      } finally {
        this.isLoading = false
      }
    },

    clearCart() {
      this.items = []
      this.count = 0
    }
  }
})
