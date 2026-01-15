<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import * as z from 'zod'
import type { FormSubmitEvent, Form } from '@nuxt/ui'

type Schema = z.output<typeof schema>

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
    message: 'To‘lov turi tanlanishi shart',
    invalid_type_error: 'Noto‘g‘ri to‘lov turi tanlandi'
  })
})

const checkoutForm = ref<Form<Schema> | null>(null)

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
      <div class="flex max-lg:flex-col gap-5">
        <UForm
          ref="checkoutForm"
          class="w-full"
          :schema="schema"
          :state="state"
          @submit="onSubmit"
        >
          <div
            class="p-4 md:p-6 rounded-3xl bg-secondary-50 w-full"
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
            class="p-4 md:p-6 rounded-3xl bg-secondary-50 w-full my-4"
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
          <CheckoutPaymentTypeSection v-model:type="state.paymentType" />
        </UForm>
        <CheckoutSidebar @submit="checkoutForm?.submit()" />
      </div>
    </UContainer>
  </div>
</template>
