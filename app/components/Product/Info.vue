<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'

// Props & Emits
const props = defineProps<{
  product: Product
}>()

const emit = defineEmits<{
  (e: 'update:sku', sku: ProductSku): void
}>()

const { locale } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''

// Selected SKU State
const selectedSku = ref<ProductSku | undefined>(props.product.skus?.[0])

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
  // Fallback to "price" only if sale_price is missing (though user said hidden, we need A price).
  const base = Number(selectedSku.value.sale_price ?? selectedSku.value.price ?? 0)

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
      price: final,
      oldPrice: base,
      discountLabel: label
    }
  }

  return {
    price: base,
    oldPrice: null,
    discountLabel: null
  }
})

const price = computed(() => currentPriceData.value.price)
const oldPrice = computed(() => currentPriceData.value.oldPrice)
const discountLabel = computed(() => currentPriceData.value.discountLabel)

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

// Installment Calculator logic
const installmentPeriod = ref(24)
const monthlyPayment = computed(() => {
  return Math.round(price.value / 24 * 1.2)
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-medium text-neutral-900 dark:text-white leading-tight mb-3">
        {{ getLoc(props.product.name) }}
      </h1>

      <div class="flex items-center gap-4 text-sm">
        <div class="flex items-center text-gray-400">
          <UIcon
            name="i-heroicons-star-solid"
            class="w-5 h-5 text-yellow-500"
          />
          <span class="ml-1 text-neutral-900 dark:text-white">5.0</span>
          <span class="mx-1 text-neutral-400">•</span>
          <span class="text-neutral-900 dark:text-white cursor-pointer">{{ props.product.skus?.length || 0 }} SKUs</span>
        </div>
      </div>
    </div>
    <!-- Variant Selector -->
    <ProductVariantSelector
      v-model="selectedSku"
      :product="product"
    />

    <!-- Price Card -->
    <div class="p-6 rounded-3xl bg-[#F7F7F7] dark:bg-neutral-800/50 space-y-6">
      <div>
        <p class="text-sm text-neutral-500 mb-1">
          Narxi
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
      <div>
        <p class="text-xs text-neutral-500 mb-1">
          Muddatli to'lov
        </p>
        <div class="bg-[#EAEAEA] dark:bg-neutral-800 rounded-2xl p-1 border border-neutral-100 dark:border-neutral-700 inline-flex gap-2 mb-2 overflow-x-auto scrollbar-hide">
          <button
            v-for="m in [24, 12, 6, 3]"
            :key="m"
            class="px-4 py-3 rounded-xl leading-4 font-medium whitespace-nowrap transition-colors cursor-pointer"
            :class="installmentPeriod === m ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600'"
            @click="installmentPeriod = m"
          >
            {{ m }} oy
          </button>
        </div>
        <div class="font-medium text-xl text-neutral-900 dark:text-white">
          {{ formatPrice(monthlyPayment) }} so'm / {{ installmentPeriod }} oy
        </div>
      </div>

      <!-- Actions -->
      <div class="grid grid-cols-2 gap-3 mt-2">
        <UButton
          color="primary"
          variant="solid"
          size="xl"
          class="justify-center rounded-[14px]"
        >
          Add to Cart
        </UButton>
        <UButton
          color="secondary"
          variant="solid"
          size="xl"
          class="justify-center rounded-[14px] text-neutral-900 bg-secondary-500!"
        >
          Checkout Now
        </UButton>
      </div>
    </div>
  </div>
</template>
