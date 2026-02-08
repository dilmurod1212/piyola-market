<script setup lang="ts">
import type { CalculationPeriod, ProductCalculation, ProductSku } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import { useCartStore } from '~/stores/cart'

const cartStore = useCartStore()

const props = defineProps<{
  selectedSku: ProductSku | undefined
}>()

const { locale, t } = useI18n()

const { selectedSku } = toRefs(props)
const installmentPeriod = defineModel<number>('period')
const calculations = defineModel<ProductCalculation | null>('calculations')

const currentCalculation = computed(() => {
  return calculations.value?.calculations?.find((c: CalculationPeriod) => c.period === installmentPeriod.value)
})
const currentQuantity = computed(() => {
  if (!selectedSku.value) return 1
  const item = cartStore.getItem(selectedSku.value.id)
  return item ? item.quantity : 1
})
const currentPriceData = computed(() => {
  if (!selectedSku.value) return { price: 0, oldPrice: null, discountLabel: null }

  // User rule: "price" is hidden cost. Use "sale_price" as base.
  const base = Number(selectedSku.value.sale_price ?? selectedSku.value.price ?? 0)
  const qty = currentQuantity.value

  const discount = Number(selectedSku.value.discount || 0)
  const type = selectedSku.value.discount_type

  if (discount > 0) {
    let final = base
    let label = ''

    if (type === 'percent') {
      final = base - (base * (discount / 100))
      label = `-${discount}%`
    } else {
      final = base - discount // fixed
      label = `-${discount.toLocaleString('uz-UZ')} so'm`
    }

    return {
      price: final * qty,
      oldPrice: base * qty,
      discountLabel: label
    }
  }

  return {
    price: base * qty,
    oldPrice: null,
    discountLabel: null
  }
})

const monthlyPayment = computed(() => {
  return currentCalculation.value?.monthly_payment || 0
})

const tabItems = computed(() => {
  return calculations.value?.calculations?.map((calc: CalculationPeriod) => ({
    label: `${calc.period} ${t('common.month')}`,
    value: calc.period
  })) || []
})

const fetchCalculations = async () => {
  const { price } = currentPriceData.value
  if (price > 0) {
    try {
      calculations.value = await ProductService.calculateProduct(price)
      if (calculations.value?.calculations?.length) {
        installmentPeriod.value = calculations.value.calculations[0]?.period
      }
    } catch (err) {
      console.error('Failed to fetch calculations:', err)
    }
  }
}
watch(() => currentPriceData.value.price, () => {
  fetchCalculations()
}, {
  immediate: true
})
</script>

<template>
  <UContainer
    v-if="calculations?.calculations?.length"
    class="max-md:bg-white max-md:py-4 md:p-0! rounded-2xl mt-2"
  >
    <!-- Title -->
    <h3 class="text-lg font-semibold ">
      {{ $t('product.installment_payment') }} ({{ calculations?.provider?.name[locale] }})
    </h3>

    <!-- Period Tabs -->
    <div class="inline-flex my-2">
      <AppTabs
        v-model="installmentPeriod"
        :items="tabItems"
        :content="false"
        :ui="{
          list: 'bg-secondary-300 rounded-xl'
        }"
      />
    </div>

    <!-- Monthly Payment -->
    <p class="text-sm leading-5">
      <span class="">{{ formatAmount(monthlyPayment) }} {{ $t('common.sum') }}</span>
      <span class="text-muted"> x </span>
      <span class="">{{ installmentPeriod }} {{ $t('common.month') }}</span>
    </p>
  </ucontainer>
</template>
