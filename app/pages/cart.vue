<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import CheckoutSummary from '~/components/Checkout/Summary.vue'
import CheckoutInstallment from '~/components/Checkout/Installment.vue'
import { CartService } from '~/services/cart.api'
import type { CartItem, CartResponse, CheckoutPayload } from '~/types/cart.types'
import { ProductService } from '~/services/product.api'
import type { ProductCalculation } from '~/types/product.types'

const { t } = useI18n()

const breadcrumbs = [
  { label: 'Asosiy', to: '/' },
  { label: 'Savat' }
]

const items = ref<CartItem[]>([])
const selectedIds = ref<number[]>([])
const isLoading = ref(true)

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

const totalItems = computed(() => items.value.reduce((acc, item) => acc + item.quantity, 0))
const selectedCount = computed(() => items.value.filter(i => selectedIds.value.includes(i.product_sku_id)).reduce((acc, item) => acc + item.quantity, 0))
const totalPrice = computed(() => items.value.filter(i => selectedIds.value.includes(i.product_sku_id)).reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0))

const isAllSelected = computed({
  get: () => !!items.value.length && selectedIds.value.length === items.value.length,
  set: (val) => {
    if (val) {
      selectedIds.value = items.value.map(i => i.product_sku_id)
    } else {
      selectedIds.value = []
    }
  }
})

const isInstallmentActive = ref(false)
const installmentDuration = ref(12) // Default to 12 months as it's common
const calculationResult = ref<ProductCalculation | null>(null)
const isCalculating = ref(false)

const calculateInstallments = async () => {
  if (!totalPrice.value) {
    calculationResult.value = null
    return
  }

  isCalculating.value = true
  try {
    const res = await ProductService.calculateProduct(totalPrice.value)
    calculationResult.value = res
  } catch (err) {
    console.error('Failed to calculate installments:', err)
  } finally {
    isCalculating.value = false
  }
}

watch([totalPrice, isInstallmentActive], ([newPrice, active]) => {
  if (active && newPrice > 0) {
    // Debounce or just call it. Since totalPrice changes on user interaction, maybe debounce is better but simple call is fine for now.
    // Use a small timeout to avoid multiple calls if price updates rapidly (though not likely in cart quantity inputs usually)
    calculateInstallments()
  } else if (!active) {
    calculationResult.value = null
  }
})

const monthlyPayment = computed(() => {
  if (!calculationResult.value || !isInstallmentActive.value) return 0
  const plan = calculationResult.value.calculations.find(c => c.period === installmentDuration.value)
  return plan ? plan.monthly_payment : 0
})

const toggleSelection = (skuId: number, selected: boolean) => {
  if (selected) {
    if (!selectedIds.value.includes(skuId)) {
      selectedIds.value.push(skuId)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(id => id !== skuId)
  }
}

const fetchCart = async () => {
  isLoading.value = true
  try {
    const res = await CartService.getCart() as CartResponse
    items.value = res?.items || []
    // Initialize selection: default all selected or keep existing
    selectedIds.value = items.value.map(i => i.product_sku_id)
  } catch (err) {
    console.error('Failed to fetch cart:', err)
    items.value = []
  } finally {
    isLoading.value = false
  }
}

const updateQuantity = async (skuId: number, quantity: number) => {
  if (quantity <= 0) {
    await removeItem(skuId)
    return
  }
  try {
    const res = await CartService.updateCart(skuId, quantity)
    items.value = res?.items || []
  } catch (err) {
    console.error('Failed to update quantity:', err)
  }
}

const removeItem = async (skuId: number) => {
  const item = items.value.find(i => i.product_sku_id === skuId)
  if (!item) return
  try {
    await CartService.deleteItem(item.id)
    selectedIds.value = selectedIds.value.filter(id => id !== skuId)
    await fetchCart()
  } catch (err) {
    console.error('Failed to remove item:', err)
  }
}

const handleCheckout = () => {
  const selectedItems = items.value.filter(i => selectedIds.value.includes(i.product_sku_id))

  if (!selectedItems.length) return

  const payload: CheckoutPayload = {
    items: selectedItems,
    installment: {
      active: isInstallmentActive.value,
      duration: isInstallmentActive.value ? installmentDuration.value : null
    }
  }

  const { saveCheckoutPayload, clearCheckoutPayload } = useCheckout()
  clearCheckoutPayload()
  saveCheckoutPayload(payload)

  const authStore = useAuthStore()

  if (!authStore.user) {
    authStore.pendingAction = 'checkout'
    authStore.openModal()
    return
  }

  navigateTo('/checkout')
}

onMounted(() => {
  fetchCart()
})
const availableDurations = computed(() => {
  if (!calculationResult.value) return []
  // Extract periods and sort them (e.g. ascending or descending as per design, usually 3, 6, 12, 24)
  // The design in Installment.vue seemed to have 24, 12, 6, 3 (descending) or arbitrary.
  // Let's sort ascending for standard feel, or respect API order.
  // API usually returns sorted, but let's be safe.
  return calculationResult.value.calculations.map(c => c.period).sort((a, b) => a - b)
})

watch(availableDurations, (durations) => {
  // If current duration is not in new list, pick the first one (or a default preference like 12)
  if (durations.length > 0 && !durations.includes(installmentDuration.value)) {
    // Prefer 12 if available, else first
    if (durations.includes(12)) {
      installmentDuration.value = 12
    } else {
      installmentDuration.value = durations[0]!
    }
  }
})
</script>

<template>
  <div class="bg-muted min-h-screen py-6">
    <UContainer>
      <div class="mb-5">
        <Breadcrumbs
          :items="breadcrumbs"
        />
      </div>

      <!-- Loading State -->
      <div
        v-if="isLoading"
        class="flex flex-col lg:flex-row gap-5"
      >
        <div class="p-6 rounded-3xl bg-secondary-50 flex-1 space-y-4">
          <USkeleton class="h-8 w-48 rounded-lg mb-6" />
          <USkeleton class="h-6 w-64 rounded-lg mb-8" />
          <CheckoutCardSkeleton
            v-for="i in 3"
            :key="i"
          />
        </div>
        <div class="p-6 rounded-3xl bg-secondary-50 lg:w-[400px] shrink-0 h-fit space-y-6">
          <USkeleton class="h-7 w-40 rounded-lg" />
          <div class="space-y-4">
            <div class="flex justify-between">
              <USkeleton class="h-4 w-24 rounded" />
              <USkeleton class="h-4 w-12 rounded" />
            </div>
            <div class="flex justify-between">
              <USkeleton class="h-4 w-24 rounded" />
              <USkeleton class="h-4 w-12 rounded" />
            </div>
          </div>
          <USkeleton class="h-10 w-full rounded-xl pt-4 border-t" />
          <USkeleton class="h-12 w-full rounded-xl mt-6" />
        </div>
      </div>

      <!-- Content State -->
      <div
        v-else-if="items.length"
        class="flex flex-col lg:flex-row gap-5"
      >
        <!-- Left Side: Items List -->
        <div class="p-6 rounded-3xl bg-secondary-50 flex-1">
          <h2 class="text-xl font-bold flex items-center gap-2">
            Savat
            <span class="text-gray text-sm font-medium leading-5">
              {{ totalItems }} ta mahsulot
            </span>
          </h2>

          <div class="mt-4 flex gap-4 items-center">
            <UCheckbox
              v-model="isAllSelected"
              size="xl"
              label="Barcha mahsulotlarni tanlash"
            />
            <span class="text-gray text-sm font-medium leading-5">
              {{ selectedCount }} ta mahsulot tanlandi
            </span>
          </div>

          <USeparator class="my-6" />

          <div class="space-y-4">
            <CheckoutCard
              v-for="item in items"
              :key="item.id"
              :item="item"
              :model-value="selectedIds.includes(item.product_sku_id)"
              selectable
              @update:model-value="(val) => toggleSelection(item.product_sku_id, val)"
              @remove="removeItem(item.product_sku_id)"
              @update:quantity="(val) => updateQuantity(item.product_sku_id, val)"
            />
          </div>
        </div>

        <!-- Right Side: Summary -->
        <div class="lg:w-[400px] shrink-0 space-y-4">
          <CheckoutSummary
            :total-items="selectedCount"
            :total-price="totalPrice"
            :discount="0"
            :promo-discount="0"
          />

          <CheckoutInstallment
            v-model="isInstallmentActive"
            v-model:duration="installmentDuration"
            :monthly-payment="monthlyPayment"
            :available-durations="availableDurations"
          />

          <UButton
            color="neutral"
            class="w-full justify-center bg-black! text-white rounded-2xl h-14 text-base font-bold"
            @click="handleCheckout"
          >
            Rasmiylashtirishga o'tish
            <template #trailing>
              <UIcon
                name="i-heroicons-arrow-right"
                class="w-5 h-5 ml-1"
              />
            </template>
          </UButton>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-20 bg-secondary-50 rounded-3xl"
      >
        <UIcon
          name="i-heroicons-shopping-cart"
          class="w-16 h-16 text-gray-400 mb-4"
        />
        <h2 class="text-2xl font-bold mb-2">
          Savatingiz bo'sh
        </h2>
        <p class="text-gray-500 mb-6">
          Siz birorta ham mahsulot qo'shmadingiz
        </p>
        <UButton
          to="/"
          color="neutral"
          variant="solid"
          class="bg-black! text-white px-8 h-12 rounded-xl"
        >
          Xarid qilishni boshlash
        </UButton>
      </div>
    </UContainer>
  </div>
</template>
