<script setup lang="ts">
import { ProductService } from '~/services/product.api'
import type { CalculationPeriod } from '~/types/product.types'

const props = defineProps<{
  amount: number
}>()

const isOpen = defineModel<boolean>('modelValue')
const emit = defineEmits<{
  (e: 'select', plan: CalculationPeriod): void
}>()

const { t, locale } = useI18n()

const loading = ref(false)
const plans = ref<CalculationPeriod[]>([])

const fetchPlans = async () => {
  loading.value = true
  try {
    const res = await ProductService.calculateProduct(props.amount)
    plans.value = res.calculations
  } catch (error) {
    console.error('Failed to calculate installment plans', error)
  } finally {
    loading.value = false
  }
}

watch(() => props.amount, () => {
  if (isOpen.value) {
    fetchPlans()
  }
})

watch(isOpen, (val) => {
  if (val) {
    fetchPlans()
  }
})

const selectPlan = (plan: CalculationPeriod) => {
  emit('select', plan)
  isOpen.value = false
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :ui="{
      content: 'sm:max-w-[480px] rounded-[24px] divide-none',
      header: 'sm:py-6 pb-0!',
      body: 'sm:pt-5 sm:pb-9 sm:px-6'
    }"
  >
    <!-- Header -->
    <template #header>
      <div class="flex items-center justify-between w-full">
        <h3 class="text-xl font-bold">
          {{ t('checkout.installment_plans') }}
        </h3>
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-heroicons-x-mark"
          class="rounded-full bg-[#F4F4F4]! dark:bg-neutral-800!"
          @click="isOpen = false"
        />
      </div>
    </template>

    <!-- Body -->
    <template #body>
      <div
        v-if="loading"
        class="flex justify-center py-8"
      >
        <UIcon
          name="i-heroicons-arrow-path"
          class="animate-spin text-3xl text-gray-400"
        />
      </div>

      <div
        v-else
        class="space-y-3"
      >
        <div
          v-for="plan in plans"
          :key="plan.period"
          class="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-gray-300 cursor-pointer transition-colors bg-gray-50/50"
          @click="selectPlan(plan)"
        >
          <div>
            <p class="font-bold text-lg">
              {{ plan.period }} {{ t('common.month') }}
            </p>
            <p class="text-sm text-gray-500">
              {{ t('checkout.total') }}:
              {{ plan.total_amount.toLocaleString(locale) }}
              {{ t('common.sum') }}
            </p>
          </div>

          <div class="text-right">
            <p class="font-bold text-primary-600">
              {{ plan.monthly_payment.toLocaleString(locale) }}
              {{ t('common.sum') }}
            </p>
            <p class="text-xs text-gray-400">
              {{ t('checkout.per_month') }}
            </p>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
