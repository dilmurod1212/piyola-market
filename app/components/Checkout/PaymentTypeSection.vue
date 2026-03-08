<script setup lang="ts">
import InstallmentModal from '~/components/Checkout/InstallmentModal.vue'
import { ProductService } from '~/services/product.api'
import type { CalculationPeriod } from '~/types/product.types'
import type { PaymentProvider } from '~/types/common.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { MobileDrawerInstallmentSelect } from '#components'

const props = defineProps<{
  amount: number
  installment: {
    active: boolean
    duration: number | null
  }
  providers: PaymentProvider[]
}>()

const emit = defineEmits<{
  (e: 'update:installment', value: { active: boolean, duration: number }): void
}>()

const overlay = useOverlay()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')
const { locale, t } = useI18n()

const paymentType = defineModel<'click' | 'payme' | 'uzum' | 'debt' | undefined>('type', { default: undefined })
const isModalOpen = ref(false)
const plans = ref<CalculationPeriod[]>([])

const selectedPlan = computed(() => {
  return plans.value.find(p => p.period === props.installment.duration)
})

const fetchPlans = async () => {
  if (!props.amount) return
  const res = await ProductService.calculateProduct(props.amount)
  plans.value = res.calculations
}

watch(() => props.amount, fetchPlans, { immediate: true })

watch(paymentType, (newVal) => {
  if (newVal === 'uzum' && !props.installment?.active) {
    openModal()
  }
})

const onPlanSelect = (plan: CalculationPeriod) => {
  emit('update:installment', {
    active: true,
    duration: plan.period
  })
}

const openModal = async () => {
  if (isSmaller.value) {
    const plan = await overlay.create(MobileDrawerInstallmentSelect, { destroyOnClose: true })
      .open({ amount: props.amount, period: selectedPlan.value?.period })
    if (plan)onPlanSelect(plan)
    else paymentType.value = undefined
  } else
    isModalOpen.value = true
}
const handleClose = () => {
  if (!selectedPlan.value) paymentType.value = undefined
}
</script>

<template>
  <div class="p-4 sm:p-6 rounded-3xl bg-secondary-50 w-full">
    <!-- Payment type -->
    <h2 class="text-xl font-bold">
      {{ t('checkout.payment_type') }}
    </h2>

    <UFormField name="paymentType">
      <URadioGroup
        v-model="paymentType"
        variant="card"
        class="mt-4"
        orientation="horizontal"
        :ui="{
          fieldset: 'grid sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5',
          item: 'w-full sm:pr-6 rounded-2xl bg-gray-50 border-2 transition-all border-transparent',
          container: 'sm:hidden my-auto'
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
              class="h-6 sm:h-8 max-w-[110px] object-contain sm:h-12 my-auto"
            >
            <p class="sm:mt-1 leading-6 font-base">
              {{ item.name[locale] }}
            </p>
          </div>
        </template>
      </URadioGroup>
    </UFormField>

    <!-- Installment info -->
    <div
      v-if="paymentType === 'uzum' && installment?.active && selectedPlan"
      class="mt-6"
    >
      <div class="flex justify-between items-center">
        <h2 class="text-xl font-bold">
          {{ t('checkout.installment_title') }}
        </h2>

        <AppButton
          class="max-md:hidden max-h-9! px-6"
          color="gray"
          :label="t('checkout.change_installment')"
          @click="openModal"
        />
      </div>

      <div
        class="mt-3 rounded-2xl px-4 py-3 border border-gray-50 grid grid-cols-2 md:grid-cols-4 gap-4 gap-y-1"
      >
        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">
            {{ t('checkout.installment_provider') }}
          </span>
          <p class="leading-6 font-semibold">
            {{ t('checkout.uzum_installment') }}
          </p>
        </div>

        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">
            {{ t('checkout.installment_period') }}
          </span>
          <p class="leading-6 font-semibold">
            {{ selectedPlan.period }} {{ t('common.month') }}
          </p>
        </div>

        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">
            {{ t('checkout.monthly_payment') }}
          </span>
          <p class="leading-6 font-semibold">
            {{ selectedPlan.monthly_payment.toLocaleString(locale) }}
            {{ t('common.sum') }}
          </p>
        </div>

        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">
            {{ t('checkout.total') }}
          </span>
          <p class="leading-6 font-semibold">
            {{ selectedPlan.total_amount.toLocaleString(locale) }}
            {{ t('common.sum') }}
          </p>
        </div>
      </div>
      <AppButton
        class="md:hidden w-full mt-3 "
        color="gray"
        :label="t('checkout.change_installment')"
        @click="openModal"
      />
    </div>

    <InstallmentModal
      v-model="isModalOpen"
      :amount="amount"
      @select="onPlanSelect"
      @close="handleClose"
    />
  </div>
</template>
