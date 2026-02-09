<script setup lang="ts">
import type { Product, ProductSku, ProductCalculation } from '~/types/product.types'
import { useCartStore } from '~/stores/cart'
import { ProductService } from '~/services/product.api'

// Props & Emits
const props = defineProps<{
  product: Product
  calculations?: ProductCalculation
  currentSku: ProductSku | undefined
}>()

const emit = defineEmits<{
  (e: 'update:sku', sku: ProductSku): void
  (e: 'open-specs'): void
}>()

const { locale, t } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''
const cartStore = useCartStore()

// Selected SKU State
const selectedSku = computed({
  get: () => props.currentSku
})

// Current quantity in cart for the selected SKU
const calculations = ref<any>(null)
const isOriginal = computed((): boolean => props.product?.is_original)

const currentQuantity = computed(() => {
  if (!selectedSku.value) return 1
  const item = cartStore.getItem(selectedSku.value.id)
  return item ? item.quantity : 1
})

// Emit default immediately on mount
onMounted(() => {
  if (selectedSku.value) {
    emit('update:sku', selectedSku.value)
  }
})

// Watch for changes from Selector
watch(selectedSku, (newSku) => {
  if (newSku) {
    emit('update:sku', newSku)
  }
})

// Price Computations from Selected SKU
// Price Computations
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

const price = computed(() => currentPriceData.value.price)
const oldPrice = computed(() => currentPriceData.value.oldPrice)
const discountLabel = computed(() => currentPriceData.value.discountLabel)

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

// Installment Calculator logic
const installmentPeriod = ref(6)

// Set default period from prop if available
watch(() => props.calculations, (newCalc) => {
  if (newCalc?.calculations?.length) {
    const defaultPeriod = newCalc?.calculations?.[0]?.period || 6
    if (!newCalc.calculations.some((c: any) => c.period === installmentPeriod.value)) {
      installmentPeriod.value = defaultPeriod
    }
  }
}, { immediate: true })

const fetchCalculations = async () => {
  if (price.value > 0) {
    try {
      calculations.value = await ProductService.calculateProduct(price.value)
    } catch (err) {
    }
  }
}
watch(() => price.value, () => {
  fetchCalculations()
}, {
  immediate: true
})
</script>

<template>
  <div>
    <UBadge
      v-if="isOriginal"
      icon="i-heroicons-solid-check-badge"
      :ui="{ base: 'px-1 py-0.5 bg-[#3A7CFF] gap-0.5' }"
    >
      {{ 'Original' }}
    </UBadge>
    <h1 class="text-xl md:text-2xl font-medium text-neutral-900 leading-tight mb-2">
      {{ getLoc(props.product.name) }}
    </h1>
    <div>
      <div class="flex items-center gap-3">
        <div class="flex items-end gap-3">
          <span class="text-xl md:text-2xl font-bold text-neutral-900 dark:text-white">
            {{ formatPrice(price) }} {{ $t('common.sum') }}
          </span>
          <span
            v-if="oldPrice"
            class="md:text-xl text-neutral-400 line-through"
          >
            {{ formatPrice(oldPrice) }} {{ $t('common.sum') }}
          </span>
        </div>

        <span
          v-if="discountLabel"
          class="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-lg"
        >
          {{ discountLabel }}
        </span>
      </div>
    </div>
  </div>
</template>
