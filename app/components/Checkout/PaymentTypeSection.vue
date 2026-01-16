<script setup lang="ts">
import InstallmentModal from '~/components/Checkout/InstallmentModal.vue'
import { ProductService } from '~/services/product.api'
import type { CalculationPeriod } from '~/types/product.types'
import type { PaymentProvider } from '~/types/common.types'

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
const { locale } = useI18n()

const paymentType = defineModel('type', {
  default: 'uzum_bank'
})
const isModalOpen = ref(false)
const plans = ref<CalculationPeriod[]>([])
const selectedPlan = computed(() => {
  return plans.value.find(p => p.period === props.installment.duration)
})

const fetchPlans = async () => {
  if (!props.amount) return
  try {
    const res = await ProductService.calculateProduct(props.amount)
    plans.value = res.calculations
  } catch (error) {
    console.error('Failed to fetch installment plans', error)
  }
}

watch(() => props.amount, fetchPlans, { immediate: true })

// Watch payment type selection
watch(paymentType, (newVal) => {
  if (newVal === 'uzum') {
    if (!props.installment.active) {
      isModalOpen.value = true
    }
  }
})

const onPlanSelect = (plan: CalculationPeriod) => {
  emit('update:installment', {
    active: true,
    duration: plan.period
  })
}

const openModal = () => {
  isModalOpen.value = true
}
</script>

<template>
  <div
    class="p-4 md:p-6 rounded-3xl bg-secondary-50 w-full"
  >
    <h2 class="text-xl font-bold">
      To’lov turi
    </h2>
    <UFormField name="paymentType">
      <URadioGroup
        v-model="paymentType"
        variant="card"
        class="mt-4"
        orientation="horizontal"
        :ui="{ fieldset: 'grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5', item: 'w-full pr-6 rounded-2xl bg-gray-50 border-2 transition-all border-transparent', container: 'hidden' }"
        :items="providers"
        value-key="code"
      >
        <template #label="{ item }">
          <div class="h-12 w-full mx-auto flex justify-center items-center">
            <img
              v-if="item.logo"
              :src="item.logo"
              :alt="item.name[locale]"
              class="h-8 w-[110px] object-contain"
            >
          </div>
          <p class="mt-2.5 leading-6 text-center">
            {{ item.name[locale] }}
          </p>
        </template>
      </URadioGroup>
    </UFormField>

    <div
      v-if="paymentType === 'uzum' && installment.active && selectedPlan"
      class="mt-6"
    >
      <div class="flex justify-between items-center">
        <h2 class="text-xl font-bold">
          Muddatli to’lov ma’lumotlari
        </h2>
        <UButton
          class="rounded-xl px-6"
          size="lg"
          variant="soft"
          label="To’lov muddatini o’zgartirish"
          @click="openModal"
        />
      </div>
      <div
        class="mt-3 rounded-2xl px-4 py-3 border border-gray-50 grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">Muddatli to’lov</span>
          <p class="leading-6 font-semibold">
            Uzum Nasiya
          </p>
        </div>
        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">To’lov muddati</span>
          <p class="leading-6 font-semibold">
            {{ selectedPlan.period }} oy
          </p>
        </div>
        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">Oylik to’lov</span>
          <p class="leading-6 font-semibold">
            {{ selectedPlan.monthly_payment.toLocaleString('uz-UZ') }} so’m
          </p>
        </div>
        <div class="space-y-1">
          <span class="font-normal text-sm text-gray leading-5">Jami to’lov</span>
          <p class="leading-6 font-semibold">
            {{ selectedPlan.total_amount.toLocaleString('uz-UZ') }} so’m
          </p>
        </div>
      </div>
    </div>

    <InstallmentModal
      v-model="isModalOpen"
      :amount="amount"
      @select="onPlanSelect"
    />
  </div>
</template>
