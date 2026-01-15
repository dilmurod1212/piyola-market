<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import Click from '~/components/Checkout/PaymentLogos/Click.vue'
import Payme from '~/components/Checkout/PaymentLogos/Payme.vue'
import Uzum from '~/components/Checkout/PaymentLogos/Uzum.vue'
import InstallmentPayment from '~/components/Checkout/PaymentLogos/InstallmentPayment.vue'

type Schema = z.output<typeof schema>
interface PaymentType {
  label: string
  value: string
  logo?: any
}

const paymentTypeValues = [
  'click',
  'payme',
  'uzum',
  'installment_payment'
] as const

const schema = z.object({
  fullName: z
    .string({ message: 'Ism va familiya majburiy' })
    .min(3, 'Ism va familiya kamida 3 ta belgidan iborat bo‘lishi kerak'),

  region: z
    .string({ message: 'Viloyat kiritilishi shart' })
    .min(2, 'Viloyat noto‘g‘ri'),

  district: z
    .string({ message: 'Tuman kiritilishi shart' })
    .min(2, 'Tuman noto‘g‘ri'),

  address: z
    .string({ message: 'Manzil majburiy' })
    .min(5, 'Manzil kamida 5 ta belgidan iborat bo‘lishi kerak'),

  paymentType: z.enum(paymentTypeValues, {
    required_error: 'To‘lov turi tanlanishi shart',
    invalid_type_error: 'Noto‘g‘ri to‘lov turi tanlandi'
  })
})

const paymentTypes = ref<PaymentType[]>([
  { label: 'CLICK', value: 'click', logo: shallowRef(Click) },
  { label: 'PayMe', value: 'payme', logo: shallowRef(Payme) },
  { label: 'UzumBank', value: 'uzum', logo: shallowRef(Uzum) },
  { label: 'Muddatli to’lov', value: 'installment_payment', logo: shallowRef(InstallmentPayment) }
])

const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Checkout' }
])

const state = reactive<Partial<Schema>>({
  fullName: undefined,
  region: undefined,
  district: undefined,
  address: undefined,
  paymentType: undefined
})

const toast = useToast()
async function onSubmit(event: FormSubmitEvent<Schema>) {
  toast.add({ title: 'Success', description: 'The form has been submitted.', color: 'success' })
  console.log(event.data)
}
</script>

<template>
  <div class="bg-muted h-full py-6">
    <UContainer>
      <div class="mb-5">
        <Breadcrumbs
          v-bind="{ items }"
        />
      </div>
      <div class="flex gap-5">
        <UForm
          class="w-full"
          :schema="schema"
          :state="state"
          @submit="onSubmit"
        >
          <div
            class="p-6 rounded-3xl bg-secondary-50 w-full"
          >
            <h2 class="text-xl font-bold">
              Buyurtmani oluvchi
            </h2>
            <div class=" mt-4">
              <CheckoutFormInput
                v-model="state.fullName"
                label="To'liq ism"
                name="fullName"
              />
            </div>
          </div>
          <div
            class="p-6 rounded-3xl bg-secondary-50 w-full my-4"
          >
            <h2 class="text-xl font-bold">
              Yetkazib berish manzili
            </h2>
            <div class="grid grid-cols-2 gap-5 mt-4">
              <CheckoutFormInput
                v-model="state.region"
                label="Viloyat"
                name="region"
              />
              <CheckoutFormInput
                v-model="state.district"
                label="Shahar/Tuman"
                name="district"
              />

              <CheckoutFormInput
                v-model="state.address"
                label="Manzil"
                name="address"
                class="col-span-2"
              />
            </div>
          </div>
          <div
            class="p-6 rounded-3xl bg-secondary-50 w-full"
          >
            <h2 class="text-xl font-bold">
              To’lov turi
            </h2>
            <UFormField name="paymentType">
              <URadioGroup
                v-model="state.paymentType"
                indicator="end"
                variant="card"
                default-value="System"
                class="mt-4"
                orientation="horizontal"
                :ui="{ fieldset: 'flex gap-5', item: 'w-full rounded-2xl bg-gray-50 border-2 transition-all border-transparent', container: 'hidden' }"
                :items="paymentTypes"
              >
                <template #label="{ item }">
                  <div class="h-12 w-full flex justify-center items-center">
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
        </UForm>
        <div
          class="p-6 rounded-3xl bg-secondary-50 lg:w-[400px] flex-shrink-0"
        />
      </div>
    </UContainer>
  </div>
</template>
