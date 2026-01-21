<script setup lang="ts">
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

const promoCode = defineModel('promocode')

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
</script>

<template>
  <div class="lg:max-w-[400px] w-full flex-shrink-0 h-fit lg:sticky top-20">
    <div class="p-4 md:p-6 rounded-3xl bg-secondary-50">
      <!-- Promo code -->
      <CheckoutFormInput
        v-model="promoCode"
        :placeholder="t('checkout.promo_placeholder')"
      />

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
    <UButton
      color="neutral"
      class="w-full justify-center bg-black! text-white rounded-2xl h-12 text-base mt-4"
      size="lg"
      trailing-icon="i-lucide-arrow-right"
      :loading="loading"
      @click="handleClick"
    >
      {{ buttonLabel }}
    </UButton>
  </div>
</template>
