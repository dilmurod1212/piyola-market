<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import CheckoutSummary from '~/components/Checkout/Summary.vue'
import CheckoutInstallment from '~/components/Checkout/Installment.vue'
import { CartService } from '~/services/cart.api'
import type { CartItem, CartResponse, CheckoutPayload } from '~/types/cart.types'
import { ProductService } from '~/services/product.api'
import type { CalculationPeriod, ProductCalculation } from '~/types/product.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { MobileDrawerInstallmentSelect } from '#components'

const localePath = useLocalePath()
const { t } = useI18n()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')
const overlay = useOverlay()
const commonStore = useCommonStore()

const breadcrumbs = computed(() => [
  { label: t('header.home'), to: localePath('/') },
  { label: t('cart.title') }
])

const items = ref<CartItem[]>([])
const selectedIds = ref<number[]>([])
const isLoading = ref(true)
const selectedPlan = ref<CalculationPeriod | null>(null)
const isInstallmentActive = ref(false)
const installmentDuration = ref(12)
const calculationResult = ref<ProductCalculation | null>(null)
const isCalculating = ref(false)
const clearBtnLoading = ref(false)
const promoCode = ref<string | null>(null)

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

const monthlyPayment = computed(() => {
  if (!calculationResult.value || !isInstallmentActive.value) return 0
  const plan = calculationResult.value.calculations.find(c => c.period === installmentDuration.value)
  return plan ? plan.monthly_payment : 0
})

const availableDurations = computed(() => {
  if (!calculationResult.value) return []
  return calculationResult.value.calculations.map(c => c.period).sort((a, b) => a - b)
})

definePageMeta({
  layoutProps: {
    showMobileHeader: false
  }
})
onMounted(() => {
  fetchCart()
})

watch([totalPrice, isInstallmentActive], async ([newPrice, active]) => {
  if (active && newPrice > 0) {
    if (isSmaller.value) {
      const plan = await overlay.create(MobileDrawerInstallmentSelect, { destroyOnClose: true })
        .open({ amount: newPrice })
      if (plan) {
        installmentDuration.value = plan.period
        selectedPlan.value = plan
      } else isInstallmentActive.value = false
    }
    calculateInstallments()
  } else if (!active) {
    selectedPlan.value = null

    calculationResult.value = null
  }
})

watch(availableDurations, (durations) => {
  if (durations.length > 0 && !durations.includes(installmentDuration.value)) {
    if (durations.includes(12)) {
      installmentDuration.value = 12
    } else {
      installmentDuration.value = durations[0]!
    }
  }
})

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
  } finally {
    isCalculating.value = false
  }
}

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
  try {
    isLoading.value = true
    const res = await CartService.getCart() as CartResponse
    items.value = res?.items || []
    selectedIds.value = items.value.map(i => i.product_sku_id)
  } catch (err) {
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
  }
}

const removeItem = async (skuId: number) => {
  const item = items.value.find(i => i.product_sku_id === skuId)
  if (!item) return
  try {
    commonStore.loadingUrl.add(`delete-cart-${skuId}`)
    await CartService.deleteItem(item.id)
    selectedIds.value = selectedIds.value.filter(id => id !== skuId)
    items.value = items.value.filter(i => i.product_sku_id !== skuId)
    // await fetchCart()
  } catch (err) {
  } finally {
    commonStore.loadingUrl.delete(`delete-cart-${skuId}`)
  }
}

const handleCheckout = () => {
  const selectedItems = items.value.filter(i => selectedIds.value.includes(i.product_sku_id))

  if (!selectedItems.length) return

  const payload: CheckoutPayload = {
    promoCode: promoCode.value,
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

  navigateTo(localePath('/checkout'))
}

const clearCart = async () => {
  const { clearCheckoutPayload } = useCheckout()
  try {
    clearBtnLoading.value = true
    await CartService.clearCart()
    clearCheckoutPayload()
    items.value = []
  } catch (e) {
  } finally {
    clearBtnLoading.value = false
  }
}
</script>

<template>
  <div>
    <template v-if="isSmaller">
      <div class="flex flex-col gap-2 min-h-[calc(100dvh-64px)]">
        <MobilePageHeader
          :show-left="false"
          class="mb-0!"
          :title="t('header.orders')"
        >
          <template
            v-if="items.length"
            #content
          >
            <div class="flex-center-between min-h-8">
              <div class="">
                <UCheckbox
                  v-model="isAllSelected"
                  size="lg"
                  :label="$t('cart.select_all')"
                />
              <!--              <span class="text-gray text-sm font-medium leading-5"> -->
              <!--                {{ $t('cart.selected_count', { count: selectedCount }) }} -->
              <!--              </span> -->
              </div>
              <UButton
                v-if="selectedCount && isAllSelected"
                :loading="clearBtnLoading"
                icon="i-heroicons-trash"
                variant="ghost"
                class="text-gray hover:text-red-500 transition-colors duration-200"
                @click="clearCart"
              />
            </div>
          </template>
        </MobilePageHeader>
        <div class="space-y-2">
          <MobileCheckoutCard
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
        <div
          v-if="items.length"
          class="grow flex flex-col justify-end"
        >
          <CheckoutInstallment
            v-model="isInstallmentActive"
            v-model:duration="installmentDuration"
            class=""
            :monthly-payment="monthlyPayment"
            :available-durations="availableDurations"
            :loading="isCalculating"
          >
            <template #content>
              <UButton
                color="neutral"
                class="w-full mt-4 justify-center bg-black! text-white rounded-2xl h-12 text-base font-medium"
                @click="handleCheckout"
              >
                <div v-if="!selectedPlan">
                  <h2
                    class="text-sm font-medium"
                  >
                    {{ t('cart.checkout_proceed') }}
                  </h2>
                  <p class="text-xs font-light">
                    {{ t('cart.items_count', { count: selectedCount }) }} {{ formatAmount(totalPrice || 0) }} {{ t('common.sum') }}
                  </p>
                </div>
                <div v-else>
                  <p class="text-sm">
                    {{ t('checkout.installment_from_amount', { amount: formatAmount(selectedPlan.monthly_payment||0), month: selectedPlan.period }) }}
                  </p>
                </div>
              </UButton>
            </template>
          </CheckoutInstallment>
        </div>
        <div
          v-else-if="isLoading"
          class=" space-y-2"
        >
          <UContainer
            v-for="item in 3"
            :key="`cart-skeleton-${item}`"
            class="rounded-2xl bg-white py-4 sm:py-6"
          >
            <div class="flex gap-3">
              <div>
                <USkeleton class="w-[75px] h-[100px]" />
              </div>
              <div class="flex flex-col gap-2 flex-1">
                <USkeleton class="w-[80%] h-4" />
                <USkeleton class="w-[30%] h-4" />
              </div>
            </div>
            <div class="flex-center-between mt-3">
              <USkeleton class="h-6 w-[40%]" />
              <USkeleton class="h-6 w-[30%]" />
            </div>
          </UContainer>
        </div>
        <div
          v-else
          class="flex flex-col items-center justify-center py-20 bg-secondary-50 rounded-3xl px-4 sm:py-6"
        >
          <div class="w-full flex-center">
            <NuxtImg
              src="/shape/empty-cart.svg"
              class="w-1/2 ml-4"
            />
          </div>
          <h2 class="text-2xl font-bold mt-4">
            {{ $t('cart.empty_title') }}
          </h2>
          <p class="text-gray-500 mb-4">
            {{ $t('cart.empty_desc') }}
          </p>
          <AppButton
            :to="localePath('/')"
            :label="t('cart.start_shopping')"
            block
          />
        </div>
      </div>
    </template>
    <template v-else>
      <div class="bg-muted min-h-dvh py-6">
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
            <div class="md:p-6 rounded-3xl bg-secondary-50 flex-1 space-y-4">
              <USkeleton class="h-8 w-48 rounded-lg mb-6" />
              <USkeleton class="h-6 w-64 rounded-lg mb-8" />
              <CheckoutCardSkeleton
                v-for="i in 3"
                :key="i"
              />
            </div>
            <div class="md:p-6 rounded-3xl bg-secondary-50 lg:w-[400px] shrink-0 h-fit space-y-6">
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
              <USkeleton class="h-10 w-full rounded-xl pt-4" />
              <USkeleton class="h-12 w-full rounded-xl mt-6" />
            </div>
          </div>

          <!-- Content State -->
          <div
            v-else-if="items.length"
            class="flex flex-col lg:flex-row gap-5 lg:items-start"
          >
            <!-- Left Side: Items List -->
            <div class="p-6 rounded-3xl bg-secondary-50 flex-1">
              <h2 class="text-xl font-bold flex items-center gap-2">
                {{ $t('cart.title') }}
                <span class="text-gray text-sm font-medium leading-5">
                  {{ $t('cart.items_count', { count: totalItems }) }}
                </span>
              </h2>

              <div class="mt-4 flex gap-4 items-center">
                <UCheckbox
                  v-model="isAllSelected"
                  size="xl"
                  :label="$t('cart.select_all')"
                />
                <span class="text-gray text-sm font-medium leading-5">
                  {{ $t('cart.selected_count', { count: selectedCount }) }}
                </span>
              </div>

              <USeparator class="my-6 " />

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
            <div class=" lg:w-100  shrink-0 space-y-4 sticky top-20">
              <CheckoutSummary
                v-model:promo-code="promoCode"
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
                :loading="isCalculating"
              />

              <UButton
                color="neutral"
                class="w-full justify-center bg-black! text-white rounded-2xl h-14 text-base font-bold"
                @click="handleCheckout"
              >
                {{ $t('cart.checkout_proceed') }}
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
            <div class="w-full flex-center">
              <NuxtImg
                src="/shape/empty-cart.svg"
                class="w-full max-w-[250px] ml-4"
              />
            </div>
            <h2 class="text-2xl font-bold mb-2 mt-4">
              {{ $t('cart.empty_title') }}
            </h2>
            <p class="text-gray-500 mb-6">
              {{ $t('cart.empty_desc') }}
            </p>
            <UButton
              :to="localePath('/')"
              color="neutral"
              variant="solid"
              class=" text-white px-8 h-12 rounded-xl"
            >
              {{ $t('cart.start_shopping') }}
            </UButton>
          </div>
        </UContainer>
      </div>
    </template>
  </div>
</template>
