<script setup lang="ts">
import type { CalculationPeriod, ProductCalculation, ProductSku } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import { useCartStore } from '~/stores/cart'
import { formatAmount, useFixedPrice } from '#imports'

const cartStore = useCartStore()

const props = defineProps<{
  selectedSku: ProductSku | undefined
}>()

const { t } = useI18n()
const { selectedSku } = toRefs(props)
const installmentPeriod = defineModel<number>('period')
const calculations = defineModel<ProductCalculation | null>('calculations')

const loading = ref<boolean>(false)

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

    if (type === 'percentage') {
      final = base - (base * (discount / 100))
      label = `-${discount}%`
    } else {
      final = base - discount // fixed
      label = `-${discount.toLocaleString('uz-UZ')} ${t('common.sum')}`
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

onMounted(() => {
  fetchCalculations()
})
const fetchCalculations = async () => {
  const { price } = currentPriceData.value
  if (price > 0) {
    try {
      loading.value = true
      calculations.value = ProductService.calculateProduct(price)
      if (calculations.value?.calculations?.length) {
        installmentPeriod.value = calculations.value.calculations.at(-1)?.period
      }
    } finally {
      loading.value = false
    }
  }
}
watch(() => currentPriceData.value.price, () => {
  fetchCalculations()
})
</script>

<template>
  <div
    class=" flex max-md:flex-col md:justify-between gap-4 w-full"
  >
    <!-- Title -->
    <div>
      <p class="text-sm text-gray font-normal">
        {{ $t('product.installment_payment') }}
      </p>

      <!-- Period Tabs -->
      <div class="inline-flex mt-1 md:mt-2">
        <CommonTab
          v-model="installmentPeriod"
          :items="tabItems"
        />
        <USkeleton
          v-if="loading && !calculations?.calculations?.length"
          class="w-32 rounded-lg h-10"
        />
      </div>
    </div>
    <div class="flex flex-col md:items-end">
      <p class="text-sm text-gray font-normal">
        {{ t('order.installment_purchase') }}
      </p>
      <div class="flex-center-between">
        <div class="flex items-end gap-3 mt-1 md:mt-4">
          <span class="text-xl font-bold ">
            {{ formatAmount(monthlyPayment) }}
          </span>
          <span>{{ t('common.sum') }}/{{ t('common.per_month') }}</span>
        </div>
        <div class="md:hidden">
          <span class="text-gray text-lg font-semibold">{{ priceFormatter(useFixedPrice(currentPriceData.price)) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
