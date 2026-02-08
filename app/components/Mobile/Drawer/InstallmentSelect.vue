<script setup lang="ts">
import type { CalculationPeriod } from '~/types/product.types'
import { ProductService } from '~/services/product.api'

const { t } = useI18n()
const props = defineProps<{
  amount: number
  period?: number
}>()

const emit = defineEmits<{
  (e: 'close', plan: CalculationPeriod): void
}>()

const isOpen = ref(false)
const loading = ref(false)
const plans = ref<CalculationPeriod[]>([])
const selectedPeriod = ref<number | null>(null)
const selectedPlan = ref<CalculationPeriod | null>(null)

onMounted(() => {
  if (props.amount)
    fetchPlans()
  if (props.period) selectedPeriod.value = props.period
})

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

const selectPlan = () => {
  selectedPlan.value = plans.value.find(plan => plan.period === selectedPeriod.value)
  isOpen.value = false
}
watch(isOpen, (val) => {
  if (!val) {
    emit('close', selectedPlan.value)
  }
})
</script>

<template>
  <UDrawer v-model:open="isOpen">
    <template #content>
      <UContainer class="pb-6">
        <!-- Title -->
        <h2 class="text-xl font-semibold mt-2">
          {{ t('checkout.select_payment_period') }}
        </h2>
        <div
          v-if="loading"
          class="py-3"
        >
          <USkeleton class="w-full h-14 mb-4 rounded-2xl" />
          <USkeleton class="w-full h-14 rounded-2xl" />
        </div>
        <URadioGroup
          v-else
          v-model="selectedPeriod"
          color="primary"
          class="py-3"
          variant="card"
          value-key="period"
          :items="plans"
          :ui="{
            item: 'rounded-2xl border-transparent border-2 bg-gray-50 flex-row-reverse justify-between items-center p-4 pl-2',
            fieldset: 'gap-4',
            container: 'hidden'
          }"
        >
          <template #label="{ item }">
            <div class="flex-center-between gap-1">
              <p class="font-medium">
                {{ item.period }} {{ t('common.month') }}
              </p>
              <h3 class="font-medium">
                {{ formatAmount(item.monthly_payment | 0) }} {{ t('common.sum') }}/{{ t('common.per_month') }}
              </h3>
            </div>
          </template>
        </URadioGroup>

        <AppButton
          class="mt-3"
          :label="t('profile.select')"
          block
          @click="selectPlan"
        />
      </UContainer>
    </template>
  </UDrawer>
</template>
