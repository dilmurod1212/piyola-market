<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { useAuthStore } from '#imports'
import { priceFormatter } from '~/composables/usePriceFormatter'

const props = defineProps<{
  order: IOrderCreateResponse
  open?: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const { t, locale } = useI18n()
const { user } = storeToRefs(useAuthStore())
const localeName = computed(() => locale.value as 'uz' | 'ru' | 'en')

// Payment type labels
const paymentTypeLabel = computed(() => {
  const map: Record<string, string> = {
    installment: t('order.paymentType.installment'),
    online_payment: t('order.paymentType.online'),
    cash: t('order.paymentType.cash'),
    card: t('order.paymentType.card')
  }
  return map[props.order.payment_type] || props.order.payment_type
})

// Installment info
const installmentInfo = computed(() => {
  if (props.order.payment_type !== 'installment' || !props.order.installment_months) return null
  const monthly = Math.round(props.order.total_amount / props.order.installment_months)
  return {
    monthly: priceFormatter(monthly),
    months: props.order.installment_months
  }
})

// Delivery price label
const deliveryPriceLabel = computed(() => {
  return props.order.delivery_price?.split('')[0] === '0'
    ? t('order.freeDelivery')
    : priceFormatter(props.order.delivery_price)
})

// Format date
function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString(locale.value, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Format price

// Parse attributes from JSON string
function parseAttributes(attrs: string): string {
  try {
    const parsed = JSON.parse(attrs)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((a: any) => a.value || a.name || a).join(', ')
    }
    return ''
  } catch {
    return ''
  }
}
</script>

<template>
  <UModal
    :title="`№${order.id} - ${t('order.details')}`"
    :open="open"
    :ui="{
      content: 'max-w-3xl',
      body: 'py-0!'
    }"
    @update:open="(val: boolean) => { if (!val) emit('close') }"
  >
    <template #body>
      <div class="space-y-6 p-1">
        <!-- Info Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Delivery Info -->
          <div class="space-y-3">
            <h3 class=" font-bold ">
              {{ t('order.deliveryInfo') }}
            </h3>

            <div class="space-y-3">
              <div v-if="order.address">
                <span class="text-gray text-sm">{{ t('order.deliveryAddress') }}:</span>
                <p class="text-sm ">
                  {{ order.address || t('profile.not_provided') }}
                </p>
              </div>

              <div>
                <span class="text-gray text-sm">{{ t('order.recipient') }}:</span>
                <p class="text-sm font-medium ">
                  {{ order.full_name }}
                </p>
              </div>
              <div>
                <span class="text-gray text-sm">{{ t('order.phoneNumber') }}:</span>
                <p class="text-sm font-medium ">
                  {{ formatPhone(user?.phone) || t('profile.not_provided') }}
                </p>
              </div>

              <div>
                <span class="text-gray text-sm">{{ t('order.order_time') }}:</span>
                <p class="text-sm font-medium ">
                  {{ formatDate(order.created_at) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Payment Info -->
          <div class="space-y-3">
            <h3 class=" font-bold ">
              {{ t('order.paymentInfo') }}
            </h3>

            <div class="space-y-3">
              <div>
                <span class="text-gray text-sm">{{ t('order.paymentType.label') }}:</span>
                <p class="text-sm font-medium ">
                  {{ paymentTypeLabel }}
                </p>
              </div>

              <div v-if="installmentInfo">
                <span class="text-gray text-sm">{{ t('order.monthlyPayment') }}:</span>
                <p class="text-sm font-medium ">
                  {{ installmentInfo.monthly }} x {{ installmentInfo.months }} {{ t('order.months') }}
                </p>
              </div>

              <div>
                <span class="text-gray text-sm">{{ t('order.deliveryPrice') }}:</span>
                <p class="text-sm font-medium ">
                  {{ deliveryPriceLabel }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Items -->
        <div>
          <h3 class="text-xl font-bold  mb-5">
            {{ t('order.orderItems') }}
          </h3>

          <div class="space-y-4">
            <div
              v-for="item in order.items"
              :key="item.id"
              class="flex gap-4"
            >
              <!-- Product Image -->
              <div class="rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100 ">
                <AppImg
                  :src="item.sku.main_image"
                  :alt="item.product?.name?.[localeName]"
                  class="w-[90px] h-[120px] object-cover"
                />
              </div>

              <!-- Product Info -->
              <div class="flex-1 min-w-0">
                <p class=" font-bold  truncate">
                  {{ item.product?.name?.[localeName] || `Product #${item.product_id}` }}
                </p>
                <!--                <p -->
                <!--                  v-if="parseAttributes(item.attributes)" -->
                <!--                  class="text-gray text-sm mt-0.5" -->
                <!--                > -->
                <!--                  {{ parseAttributes(item.attributes) }} -->
                <!--                </p> -->
                <p class="text-gray text-sm mt-0.5">
                  {{ t('order.quantity') }}: {{ item.quantity }} {{ t('order.piece') }}
                </p>
                <p class="text-sm font-bold  mt-1">
                  {{ priceFormatter(item.sku.sale_price || item.sku.price) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="w-full flex items-center justify-between">
        <span class="text font-medium text-gray">{{ t('order.total') }}:</span>
        <span class="text-lg font-bold ">
          {{ priceFormatter(order.total_amount) }}
        </span>
      </div>
    </template>
  </UModal>
</template>
