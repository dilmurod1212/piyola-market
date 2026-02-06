<script setup lang="ts">
import type { Product, ProductSku, ProductCalculation } from '~/types/product.types'
import { useCartStore } from '~/stores/cart'
import { ProductService } from '~/services/product.api'

// Props & Emits
const props = defineProps<{
  product: Product
  calculations?: ProductCalculation
}>()

const emit = defineEmits<{
  (e: 'update:sku', sku: ProductSku): void
  (e: 'open-specs'): void
}>()

const { locale, t } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''
const cartStore = useCartStore()

// Selected SKU State
const selectedSku = ref<ProductSku | undefined>(props.product.skus?.[0])

// Current quantity in cart for the selected SKU
const calculations = ref<ProductCalculation | null>(null)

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

const price = computed(() => currentPriceData.value.price)
const oldPrice = computed(() => currentPriceData.value.oldPrice)
const discountLabel = computed(() => currentPriceData.value.discountLabel)
const isOriginal = computed((): boolean => props.product?.is_original)
const badges = computed(() => props.product.badges.filter(badge => badge.id !== 4))

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

// Installment Calculator logic
const installmentPeriod = ref<number>(6)

// Set default period from prop if available
watch(() => props.calculations, (newCalc) => {
  if (newCalc?.calculations?.length) {
    const defaultPeriod = newCalc?.calculations?.[0]?.period || 6
    if (!newCalc.calculations.some((c: any) => c.period === installmentPeriod.value)) {
      installmentPeriod.value = defaultPeriod
    }
  }
}, { immediate: true })

const currentCalculation = computed(() => {
  return props.calculations?.calculations?.find((c: any) => c.period === installmentPeriod.value)
})

const displayMonthlyPayment = computed(() => {
  if (currentCalculation.value) {
    return currentCalculation.value?.monthly_payment || 0
  }
  // Fallback to old hardcoded logic if no calculations provided
  // In fallback case we still need qty because it's a frontend calc
  const qty = currentQuantity.value
  const basePrice = price.value / qty // convert total back to unit price for clear math if needed, but easier to use price directly
  return Math.round((price.value / installmentPeriod.value * 1.2))
})

const fetchCalculations = async () => {
  if (price.value > 0) {
    try {
      calculations.value = await ProductService.calculateProduct(price.value)
    } catch (err) {
      console.error('Failed to fetch calculations:', err)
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
    <div class=" w-full flex gap-2">
      <UBadge
        v-if="isOriginal"
        size="lg"
        icon="i-heroicons-solid-check-badge"
        class="rounded-2xl"
        :ui="{ base: ' bg-[#3A7CFF] gap-0.5' }"
      >
        {{ 'Original' }}
      </UBadge>
      <div class="flex gap-2">
        <UBadge
          v-for="badge in badges"
          :key="badge.id"
          class="rounded-2xl"
          size="lg"
          :ui="{ base: ` bg-[#ED3131] gap-0.5 ${badge.icon ? 'pr-1.5' : ''}` }"
          :icon="badge.icon ? `i-heroicons-solid-${badge.icon}` : null"
          :style="{ backgroundColor: badge.bg_color, color: badge.text_color }"
        >
          {{ badge.name[locale] }}
        </UBadge>
      </div>
    </div>
    <div class="flex flex-col gap-6">
      <!-- Header -->
      <div>
        <h1
          class="text-2xl font-medium text-neutral-900 dark:text-white leading-tight mt-3"
          :class="{ 'mb-3': product.reviews_count }"
        >
          {{ getLoc(props.product.name) }}
        </h1>

        <div
          v-if=" product.reviews_count"
          class="flex items-center gap-4 text-sm"
        >
          <div class="flex items-center text-gray-400">
            <UIcon
              name="i-heroicons-star-solid"
              class="w-5 h-5 text-yellow-500"
            />
            <span class="ml-1 text-neutral-900 dark:text-white">5.0</span>
            <span class="mx-1 text-neutral-400">•</span>
            <span class="text-neutral-900 dark:text-white cursor-pointer">{{ product.reviews_count || 0 }} reviews</span>
          </div>
        </div>
      </div>
      <!-- Variant Selector -->
      <ProductVariantSelector
        v-model="selectedSku"
        :product="product"
      />

      <!-- Description & Specs Trigger -->
      <div v-if="getLoc(product.description) || product.characteristics?.length">
        <div
          class="w-full bg-[#F7F7F7] cursor-pointer dark:bg-neutral-800/50 rounded-2xl p-4 flex items-center justify-between text-neutral-900 dark:text-white transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
          @click="emit('open-specs')"
        >
          <div class="flex items-center gap-3">
            <UIcon
              name="i-heroicons-information-circle"
              class="w-6 h-6 text-black"
            />
            <span class="font-medium text-black">{{ t('product.specifications') }}</span>
          </div>
          <UIcon
            name="i-heroicons-chevron-right"
            class="w-5 h-5 text-black"
          />
        </div>

      <!-- Specs Drawer -->
      </div>

      <!-- Price Card -->
      <div class="p-6 rounded-3xl bg-[#F7F7F7] dark:bg-neutral-800/50 space-y-6">
        <div>
          <p class="text-sm text-neutral-500 mb-1">
            {{ t('checkout.price') }}
          </p>
          <div class="flex items-center gap-3">
            <div class="flex items-end gap-3">
              <span class="text-2xl font-bold text-neutral-900 dark:text-white">
                {{ formatPrice(price) }} so'm
              </span>
              <span
                v-if="oldPrice"
                class="text-xl text-neutral-400 line-through"
              >
                {{ formatPrice(oldPrice) }} so'm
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

        <!-- Installment -->
        <ProductInstallmentCalculation
          v-model="installmentPeriod"
          v-bind="{ selectedSku }"
        />

        <!-- Actions -->
        <ProductAddToCart
          :product="product"
          :sku="selectedSku"
          :installment="{ active: !!calculations?.calculations?.length, duration: installmentPeriod }"
        />
      </div>
    </div>
  </div>
</template>
