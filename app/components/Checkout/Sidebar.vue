<script setup lang="ts">
import { OrderService } from '~/services/order.api'
import type { IPromoCode } from '~/types/order.types'

const toast = useToast()

const emits = defineEmits<{
  (e: 'submit'): void
}>()

const props = defineProps<{
  loading?: boolean
  count: number
  subtotal: number
  discount: number
  total: number
  paymentType?: string
}>()

const promoCode = defineModel<string | null>('promoCode', { default: null })
const promoData = ref<IPromoCode | null>(null)
const loadingPromoCode = ref(false)
const total = computed(() => promoData.value?.calculation.total ?? props.total)

const { t, locale } = useI18n()

const buttonLabel = computed(() => {
  if (props.paymentType === 'uzum') {
    return t('checkout.installment_submit')
  }
  return t('checkout.payment_submit')
})

const handleClick = () => {
  emits('submit')
}

let timeout: ReturnType<typeof setTimeout>

watch(() => promoCode.value, (value) => {
  if (value)
    handlePromoCode(value as string)
  else clearPromo()
}, { flush: 'sync' })

const handlePromoCode = (value: string) => {
  promoCode.value = value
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
      amount: props.total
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
  <div class="lg:max-w-100 w-full shrink-0 h-fit lg:sticky top-20">
    <div class="p-4 sm:p-6 rounded-3xl bg-secondary-50">
      <!-- Promo code -->
      <UInput
        v-model="promoCode"
        :placeholder="t('checkout.promo_placeholder')"
        class="w-full"
        variant="none"
        :ui="{ trailing: 'pe-1', base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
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
      <div class="space-y-4 my-4">
        <div class="text-gray flex justify-between items-center">
          <span>
            {{ t('cart.items_count', { count }) }}
          </span>
          <span>
            {{ subtotal.toLocaleString(locale) }} {{ t('common.sum') }}
          </span>
        </div>

        <div
          v-if="discount > 0"
          class="text-gray flex justify-between items-center"
        >
          <span>{{ t('checkout.discount') }}</span>
          <span class="text-red-500">
            -{{ discount.toLocaleString(locale) }} {{ t('common.sum') }}
          </span>
        </div>
        <!--        <pre>{{ promoData }}</pre> -->
        <div
          v-if="promoData?.valid"
          class="text-gray flex justify-between items-center"
        >
          <span>{{ t('checkout.promo_placeholder') }}: {{ promoData?.promo_code.code }}</span>
          <span class="text-red-500">
            -{{ formatAmount(promoData?.promo_code.value || 0) }} {{ t('common.sum') }}
          </span>
        </div>

        <div class="text-gray flex justify-between items-center">
          <span>{{ t('checkout.delivery_price') }}</span>
          <span class="text-primary-600">
            {{ t('common.free') }}
          </span>
        </div>
      </div>

      <!-- Total -->
      <div class="flex justify-between items-center font-bold text-xl">
        <p>{{ t('checkout.total') }}</p>
        <p>
          {{ total.toLocaleString(locale) }} {{ t('common.sum') }}
        </p>
      </div>
    </div>

    <!-- Submit button -->
    <div class="p-4 sm:p-6 md:px-0 max-md:bg-white max-md:mt-2 max-md:rounded-t-2xl">
      <AppButton
        class="w-full justify-center"
        trailing-icon="i-lucide-arrow-right"
        :loading="loading"
        @click="handleClick"
      >
        {{ buttonLabel }}
      </AppButton>
    </div>
  </div>
</template>
