// composables/useCartDiscount.ts

import useFixedPrice from '~/composables/useFixedPrice'

interface ProductSku {
  price: string
  discount: string | null
  discount_type: 'fixed' | 'percentage' | null
}

interface CartItem {
  quantity?: number
  product_sku: ProductSku
}

export const useDiscountCalculator = (items?: Ref<CartItem[]> | CartItem[]) => {
  const cartItems = isRef(items) ? items : ref(items)

  // Bitta item uchun chegirmani hisoblash
  const getItemDiscount = (item: CartItem): number => {
    const quantity = item.quantity || 1
    const price = Number(useFixedPrice(useFixedPrice(item.product_sku.sale_price))) || 0
    const discount = Number(item.product_sku.discount) || 0
    const discountType = item.product_sku.discount_type

    if (!discount || !discountType) return 0

    if (discountType === 'fixed') {
      return discount * quantity
    }

    // percentage
    return (price * discount / 100) * (item.quantity ?? 1)
  }

  // Bitta item uchun chegirmadan keyingi narx
  const getItemPrice = (item: CartItem): number => {
    const quantity = item.quantity || 1
    const price = Number(useFixedPrice(item.product_sku.sale_price)) || 0
    const discount = Number(item.product_sku.discount) || 0
    const discountType = item.product_sku.discount_type

    if (!discount || !discountType) {
      return price * quantity
    }

    if (discountType === 'fixed') {
      return (price - discount) * quantity
    }

    // percentage
    return (price * (1 - discount / 100)) * quantity
  }

  // Umumiy narx (chegirmasiz)
  const totalPrice = computed(() => {
    return cartItems.value?.reduce((sum, item) => {
      const quantity = item.quantity || 1
      const price = Number(useFixedPrice(item.product_sku.sale_price)) || 0
      return sum + (price * quantity)
    }, 0)
  })

  // Umumiy chegirma summasi
  const totalDiscount = computed(() => {
    return cartItems.value?.reduce((sum, item) => {
      return sum + getItemDiscount(item)
    }, 0)
  })

  // Chegirmadan keyingi umumiy narx
  const totalWithDiscount = computed(() => {
    return cartItems.value?.reduce((sum, item) => {
      return sum + getItemPrice(item)
    }, 0)
  })

  return {
    totalPrice,
    totalDiscount,
    totalWithDiscount,
    getItemDiscount,
    getItemPrice
  }
}
