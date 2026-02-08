<script setup lang="ts">
import type { IPromoCode } from '~/types/order.types'
import { OrderService } from '~/services/order.api'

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

const promoCode = defineModel<string | null>('promoCode', { default: null })
const promoData = ref<IPromoCode | null>(null)
const loadingPromoCode = ref(false)
let timeout: ReturnType<typeof setTimeout>

const formatPrice = (val: number) => val.toLocaleString(locale)

const finalTotal = computed(() => {
  return props.totalPrice - props.discount - promoDiscount.value
})

const promoDiscount = computed(() => promoData.value?.promo_code?.value || props.promoDiscount)

const deliveryLabel = computed(() => {
  if (typeof props.deliveryPrice === 'number') {
    return `${formatPrice(props.deliveryPrice)} ${t('common.sum')}`
  }
  return t('common.free')
})

const handlePromoCode = (event: Event) => {
  const input = event.target as HTMLInputElement
  promoCode.value = input.value
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()

  clearTimeout(timeout)
  timeout = setTimeout(() => {
    checkPromoCode()
  }, 300)
}
const checkPromoCode = async () => {
  try {
    loadingPromoCode.value = true
    const payload = {
      code: promoCode.value,
      amount: props.totalPrice
    }
    promoData.value = await OrderService.checkPromoCode(payload)
  } catch (e) {
    console.error(e)
  } finally {
    loadingPromoCode.value = false
  }
}
const clearPromo = () => {
  promoData.value = null
  promoCode.value = null
}
</script>

<template>
  <div class="p-4 sm:p-6 rounded-xl bg-white space-y-2 sm:space-y-3 md:space-y-4">
    <!-- Promo code (disabled) -->
    <UInput
      :value="promoCode"
      :placeholder="t('checkout.promo_placeholder')"
      class="w-full"
      variant="none"
      :ui="{ trailing: 'pe-1', base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
      @input="handlePromoCode"
    >
      <template
        v-if="promoCode?.length"
        #trailing
      >
        <UButton
          color="neutral"
          variant="link"
          class="text-gray"
          size="sm"
          icon="i-lucide-circle-x"
          aria-label="Clear input"
          :loading="loadingPromoCode"
          @click="clearPromo"
        />
      </template>
    </UInput>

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
        <span>{{ t('checkout.promo_placeholder') }}: {{ promoCode }}</span>
        <span class="font-medium text-red-500">
          -{{ formatAmount(promoDiscount) }} {{ t('common.sum') }}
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
