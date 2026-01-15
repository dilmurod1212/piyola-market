<script setup lang="ts">
import Click from '~/components/Checkout/PaymentLogos/Click.vue'
import Payme from '~/components/Checkout/PaymentLogos/Payme.vue'
import Uzum from '~/components/Checkout/PaymentLogos/Uzum.vue'
import InstallmentPayment from '~/components/Checkout/PaymentLogos/InstallmentPayment.vue'

interface PaymentType {
  label: string
  value: string
  logo?: any
}

const paymentTypes = ref<PaymentType[]>([
  { label: 'CLICK', value: 'click', logo: shallowRef(Click) },
  { label: 'PayMe', value: 'payme', logo: shallowRef(Payme) },
  { label: 'UzumBank', value: 'uzum', logo: shallowRef(Uzum) },
  { label: 'Muddatli to’lov', value: 'installment_payment', logo: shallowRef(InstallmentPayment) }
])

const paymentType = defineModel('type')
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
        :items="paymentTypes"
      >
        <template #label="{ item }">
          <div class="h-12 w-full mx-auto flex justify-center items-center">
            <component
              :is="item.logo"
            />
          </div>
          <p class="mt-2.5 leading-6 text-center">
            {{ item.label }}
          </p>
        </template>
      </URadioGroup>
    </UFormField>
  </div>
</template>
