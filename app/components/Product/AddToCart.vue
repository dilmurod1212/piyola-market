<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import type { Product, ProductSku } from '~/types/product.types'

import { useAuthStore } from '~/stores/auth'
import type { CheckoutPayload } from '~/types/cart.types'
import { useCommonStore } from '~/stores/common'
import { LazyCheckoutFormModal, LazyMobileDrawerCheckoutForm } from '#components'
import { useWindowSize } from '@vueuse/core'
import { useFixedPrice } from '#imports'

const props = withDefaults(defineProps<{
  isOrder?: boolean
  product: Product
  sku: ProductSku | undefined
  layout?: 'grid' | 'flex'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  installment?: { active: boolean, duration: number | null }
  disabled?: boolean
  showCartButton?: boolean
  paymentType?: 'installment' | 'cash'
  paymentMethod: 'CLICK' | 'PAYME' | string
}>(), {
  showCartButton: true,
  layout: 'grid',
  size: 'xl',
  installment: () => ({ active: false, duration: null })
})

const { t } = useI18n()
const cartStore = useCartStore()
const commonStore = useCommonStore()
const authStore = useAuthStore()
const localePath = useLocalePath()
const router = useRouter()
const { addLoading } = storeToRefs(cartStore)
const overlay = useOverlay()
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)

const heightClass = computed(() => {
  return props.size === 'xl' ? 'h-12' : 'h-10'
})

const isInCart = computed(() => {
  if (!props.sku) return false
  return cartStore.isInCart(props.sku.id)
})

const cartItem = computed(() => {
  if (!props.sku) return null
  return cartStore.getItem(props.sku.id)
})

const handleAddToCart = () => {
  if (props.product && props.sku) {
    cartStore.addItem(props.product, props.sku)
  }
}

const handleBuyNow = async () => {
  if (!props.product || !props.sku) return

  try {
    // Construct payload directly without API call
    const item: any = {
      id: 0, // Temporary ID
      cart_id: 0,
      product_sku_id: props.sku.id,
      quantity: 1,
      price: useFixedPrice(props.sku.price),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      product_sku: {
        ...props.sku,
        product: props.product
      }
    }

    const payload: CheckoutPayload = {
      items: [item],
      installment: props.installment,
      paymentType: props.paymentType,
      paymentMethod: props.paymentMethod
    }

    if (props.isOrder) {
      const modal = isMobile.value ? overlay.create(LazyMobileDrawerCheckoutForm) : overlay.create(LazyCheckoutFormModal)
      modal.open({ payload })
      return
    }
    // Save & Redirect
    const { saveCheckoutPayload, clearCheckoutPayload } = useCheckout()
    clearCheckoutPayload()
    saveCheckoutPayload(payload)

    if (!authStore.user) {
      authStore.pendingAction = 'checkout'
      authStore.openModal()
      return
    }

    router.push(localePath('/checkout'))
  } catch (err) {
  }
}

const handleGoToCart = () => {
  router.push(localePath('/cart'))
}

const increment = () => {
  if (props.sku) {
    cartStore.updateQuantity(props.sku.id, (cartItem.value?.quantity || 0) + 1, 'increment')
  }
}

const decrement = () => {
  if (props.sku) {
    cartStore.updateQuantity(props.sku.id, (cartItem.value?.quantity || 1) - 1, 'decrement')
  }
}
</script>

<template>
  <div
    :class="[
      layout === 'grid' ? 'grid grid-cols-2 gap-2 sm:gap-3 mt-2' : 'flex items-center gap-2 sm:gap-3',
      isOrder && 'gap-5', !showCartButton && !isInCart && 'gap-0!'
    ]"
  >
    <!-- Left Action: Buy Now OR Counter -->
    <div
      v-if="isOrder"
      :class="layout === 'flex' ? 'flex-1' : ''"
    >
      <AppButton
        v-if="product?.is_active"
        :disabled="disabled"
        class="w-full flex-1"
        ios-style
        @click="handleBuyNow"
      >
        {{ t('order.place_order') }}
      </AppButton>
      <AppButton
        v-else
        class="w-full flex-1"
        color="gray"
        disabled
      >
        {{ t('common.not_available_for_sale') }}
      </AppButton>
    </div>
    <div
      v-else-if="!isInCart && !isOrder"
      :class="layout === 'flex' ? 'flex-1' : ''"
      class="max-md:order-2"
    >
      <UButton

        variant="solid"
        :size="size"
        class="w-full min-h-12 shrink-0 justify-center rounded-2xl text-neutral-900 bg-[#EAEAEA]! border-none"
        :ui="{ base: heightClass }"
        @click="handleBuyNow"
      >
        {{ t('product.buy_now') }}
      </UButton>
    </div>
    <div
      v-else
      class="flex items-center justify-between bg-[#EAEAEA] h-max rounded-2xl px-2 max-md:order-2"
      :class="[layout === 'flex' ? 'flex-1' : '', heightClass]"
    >
      <UButton

        variant="ghost"
        icon="i-heroicons-minus"
        class="rounded-lg min-h-12 text-neutral-900"
        :loading="commonStore.loadingUrl.has('decrement')"
        @click="decrement"
      />
      <span class="font-medium text-neutral-900">{{ cartItem?.quantity }}</span>
      <UButton

        variant="ghost"
        icon="i-heroicons-plus"
        class="rounded-lg min-h-12 text-neutral-900"
        :loading="commonStore.loadingUrl.has('increment')"
        @click="increment"
      />
    </div>

    <!-- Right Action: Add to Cart OR Go to Cart -->
    <template v-if="product?.is_active">
      <div v-if="isOrder && !isInCart">
        <UButton
          v-if="showCartButton"
          variant="soft"
          size="xl"
          class="h-12 px-3 rounded-2xl"
          icon="i-heroicons-solid-shopping-cart"
          :loading="addLoading"
          @click="handleAddToCart"
        />
      </div>
      <div
        v-else
        :class="layout === 'flex' ? 'flex-1' : ''"
        class="max-md:order-1"
      >
        <UButton
          v-if="!isInCart"

          variant="solid"
          :size="size"
          class="justify-center min-h-12 rounded-2xl text-white bg-primary! w-full shrink-0"
          :ui="{ base: heightClass }"
          :loading="addLoading"
          @click="handleAddToCart"
        >
          {{ t('product.add_to_cart') }}
        </UButton>
        <UButton
          v-else
          :variant="isOrder ? 'soft' :'solid'"
          :size="size"
          class="justify-center min-h-12 rounded-2xl  w-full shrink-0"
          :ui="{ base: heightClass }"
          @click="handleGoToCart"
        >
          {{ t('product.go_to_cart') }}
          <template #trailing>
            <UIcon
              name="i-heroicons-arrow-right"
              class="w-5 h-5 max-md:hidden"
            />
          </template>
        </UButton>
      </div>
    </template>
  </div>
</template>
