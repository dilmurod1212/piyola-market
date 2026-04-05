<script setup lang="ts">
import type { Product, ProductSku, ProductCalculation } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import { priceFormatter } from '~/composables/usePriceFormatter'

const props = defineProps<{
  product: Product
  currentPriceData: {
    price: number
    oldPrice: number | null
    discountLabel: string | null
  }
}>()

const emit = defineEmits<{
  (e: 'update:sku', sku: ProductSku): void
  (e: 'open-specs'): void
}>()

const { locale, t } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''

const selectedSku = defineModel<ProductSku | undefined>({ default: undefined })

const calculation = ref<ProductCalculation | null>(null)
const paymentType = ref<'installment' | 'cash'>('installment')
const cashMethod = ref<string>('')
const { providers } = storeToRefs(useProductStore())

const { currentPriceData } = toRefs(props)
const price = computed(() => currentPriceData.value.price)
const oldPrice = computed(() => currentPriceData.value.oldPrice)
const discountLabel = computed(() => currentPriceData.value.discountLabel)
const isOriginal = computed((): boolean => props.product?.is_original)
const tabItems = computed(() => {
  return [
    { label: t('checkout.installment'), value: 'installment' },
    { label: t('checkout.online_payment'), value: 'cash' }
  ]
})

const installmentPeriod = ref<number>(12)

const fetchCalculations = async () => {
  if (price.value > 0) {
    calculation.value = await ProductService.calculateProduct(price.value)
  }
}
watch(() => price.value, () => {
  fetchCalculations()
}, {
  immediate: true
})

watch(paymentType, (val) => {
  if (val === 'cash' && providers.value?.[0] && !cashMethod.value) {
    cashMethod.value = providers.value[0].code
  }
})
</script>

<template>
  <div>
    <div class=" w-full flex gap-2">
      <UBadge
        v-if="isOriginal"
        size="lg"
        icon="i-heroicons-solid-check-badge"
        class="rounded-2xl text-blue"
        :ui="{ base: ' bg-transparent border border-blue gap-0.5' }"
      >
        {{ 'Original' }}
      </UBadge>
    </div>
    <div class="flex flex-col gap-6">
      <!-- Header -->
      <div>
        <h1
          class="text-2xl font-medium leading-tight mt-3"
          :class="{ 'mb-3': product.reviews_count }"
        >
          {{ getLoc(props.product.name) }}
        </h1>

        <div
          v-if=" product.reviews_count"
          class="flex items-center gap-4 text-sm"
        >
          <div class="flex items-center ">
            <UIcon
              name="i-heroicons-star-solid"
              class="w-5 h-5 "
            />
            <span class="ml-1 ">{{ product.rating }}</span>
            <span class="mx-1 text-neutral-400">•</span>
            <span class=" cursor-pointer">{{ product.reviews_count || 0 }} {{ t('common.reviews') }}</span>
          </div>
        </div>

        <div
          class="flex flex-col mt-2"
        >
          <p class="text-sm text-gray font-normal">
            {{ t('checkout.price') }}
          </p>
          <div class="flex items-center gap-1">
            <div class="flex items-end gap-3">
              <span class="text-xl font-bold ">
                {{ priceFormatter(price) }}
              </span>
              <span
                v-if="oldPrice"
                class="text-xl text-neutral-400 line-through"
              >
                {{ priceFormatter(oldPrice) }}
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
      <!-- Variant Selector -->
      <ProductVariantSelector
        v-model="selectedSku"
        :product="product"
      />

      <!-- Description & Specs Trigger -->
      <div v-if="getLoc(product.description) || product.characteristics?.length">
        <div
          class="w-full bg-secondary-300 cursor-pointer rounded-2xl p-4 md:px-6 flex items-center justify-between  transition-colors duration-300 hover:bg-secondary-400"
          @click="emit('open-specs')"
        >
          <div class="flex items-center gap-3">
            <UIcon
              name="i-heroicons-information-circle"
              class="w-6 h-6 text-primary"
            />
            <span class="font-medium text-primary">{{ t('product.specifications') }}</span>
          </div>
          <UIcon
            name="i-heroicons-chevron-right"
            class="w-5 h-5 text-primary"
          />
        </div>

      <!-- Specs Drawer -->
      </div>

      <!-- Price Card -->
      <div class="p-6 rounded-3xl bg-secondary-100 space-y-5">
        <CommonTab
          v-model="paymentType"
          :items="tabItems"
          size="lg"
          block
        />
        <!-- Installment -->
        <LazyProductInstallmentCalculation
          v-show="paymentType === 'installment'"
          v-model:period="installmentPeriod"
          v-bind="{ selectedSku }"
          :is-white="true"
        />
        <div
          v-show="paymentType === 'cash'"
          class="flex flex-col"
        >
          <p class="text-sm text-gray font-normal">
            {{ t('checkout.price') }}
          </p>
          <div class="flex items-center gap-1">
            <div class="flex items-end gap-3">
              <span class="text-xl font-bold ">
                {{ priceFormatter(price) }}
              </span>
              <span
                v-if="oldPrice"
                class="text-xl text-neutral-400 line-through"
              >
                {{ priceFormatter(oldPrice) }}
              </span>
            </div>

            <span
              v-if="discountLabel"
              class="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-lg"
            >
              {{ discountLabel }}
            </span>
          </div>
          <div class="mt-5">
            <p class="text-sm font-normal">
              {{ t('order.select_payment_method') }}
            </p>
            <URadioGroup
              v-model="cashMethod"
              variant="card"
              class="mt-2"
              orientation="horizontal"
              :ui="{
                fieldset: 'flex gap-3 md:gap-5',
                item: 'flex-1 sm:pr-6 rounded-2xl bg-gray-50 border-2 transition-all border-transparent cursor-pointer',
                container: 'sm:hidden'
              }"
              :items="providers"
              value-key="code"
            >
              <template #label="{ item }">
                <div class=" w-full sm:mx-auto max-sm:flex-row-reverse flex flex-col justify-between items-center">
                  <img
                    v-if="item.logo"
                    :src="item.logo"
                    :alt="item.name[locale]"
                    class="h-7  object-contain my-auto"
                  >
                </div>
              </template>
            </URadioGroup>
          </div>
        </div>
        <!-- Actions -->
        <ProductAddToCart
          :disabled="paymentType === 'cash' && !cashMethod"
          :show-cart-button="paymentType !== 'cash'"
          is-order
          layout="flex"
          :product="product"
          :sku="selectedSku"
          :installment="paymentType === 'installment' ? { active: !!calculation?.calculations?.length, duration: installmentPeriod } : undefined"
          :payment-type="paymentType === 'cash' ? cashMethod : 'installment'"
        />
      </div>
    </div>
  </div>
</template>
