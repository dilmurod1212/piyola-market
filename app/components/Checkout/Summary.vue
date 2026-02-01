<script setup lang="ts">
interface Props {
  totalItems: number
  totalPrice: number
  discount?: number
  promoDiscount?: number
  deliveryPrice?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  discount: 0,
  promoDiscount: 0,
  deliveryPrice: 'free'
})

const { t, locale } = useI18n()

const formatPrice = (val: number) => val.toLocaleString(locale)

const finalTotal = computed(() => {
  return props.totalPrice - props.discount - props.promoDiscount
})

const deliveryLabel = computed(() => {
  if (typeof props.deliveryPrice === 'number') {
    return `${formatPrice(props.deliveryPrice)} ${t('common.sum')}`
  }
  return t('common.free')
})
</script>

<template>
  <div class="p-4 sm:p-6 rounded-xl bg-white space-y-2 sm:space-y-3 md:space-y-4">
    <!-- Promo code (disabled) -->
    <div class="relative">
      <input
        type="text"
        disabled
        :placeholder="t('checkout.promo_placeholder')"
        class="w-full h-12 px-4 bg-[#F8F8F8] rounded-2xl border-none focus:ring-1 focus:ring-black outline-none text-sm placeholder:text-gray"
      >
    </div>

    <!-- Summary -->
    <div class="space-y-4 pt-2">
      <div class="flex justify-between text-gray">
        <span>
          {{ t('cart.items_count', { count: totalItems }) }}
        </span>
        <span class="font-medium">
          {{ formatPrice(totalPrice) }} {{ t('common.sum') }}
        </span>
      </div>

      <div
        v-if="discount > 0"
        class="flex justify-between text-gray"
      >
        <span>{{ t('checkout.discount') }}</span>
        <span class="font-medium">
          -{{ formatPrice(discount) }} {{ t('common.sum') }}
        </span>
      </div>

      <div
        v-if="promoDiscount > 0"
        class="flex justify-between text-gray"
      >
        <span>{{ t('checkout.promo_discount') }}</span>
        <span class="font-medium">
          -{{ formatPrice(promoDiscount) }} {{ t('common.sum') }}
        </span>
      </div>

      <div class="flex justify-between text-gray">
        <span>{{ t('checkout.delivery_price') }}</span>
        <span class="font-medium">
          {{ deliveryLabel }}
        </span>
      </div>
    </div>

    <!-- Total -->
    <div class="flex justify-between items-center bg-white">
      <span class="text-xl font-bold">
        {{ t('checkout.total') }}
      </span>
      <span class="text-xl font-bold">
        {{ formatPrice(finalTotal) }} {{ t('common.sum') }}
      </span>
    </div>
  </div>
</template>
