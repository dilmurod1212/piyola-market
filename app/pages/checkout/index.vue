<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { vMaska } from 'maska/vue'

type Schema = z.output<typeof schema>

const schema = z.object({
  email: z.email('Invalid email'),
  password: z.string('Password is required').min(8, 'Must be at least 8 characters'),
  surname: z.string('Password is required').min(8, 'Must be at least 8 characters'),
  name: z.string('Password is required').min(8, 'Must be at least 8 characters'),
  phoneNumber: z.string('Password is required').min(8, 'Must be at least 8 characters'),
  region: z.string('Password is required').min(8, 'Must be at least 8 characters'),
  district: z.string('Password is required').min(8, 'Must be at least 8 characters'),
  address: z.string('Password is required').min(8, 'Must be at least 8 characters')
})
type PaymentType = 'click' | 'payme' | 'uzum' | 'debt'
const paymentTypes = ref<PaymentType[]>(['click', 'payme', 'uzum', 'debt'])

const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Checkout' }
])

const state = reactive<Partial<Schema>>({
  surname: undefined,
  name: undefined,
  phoneNumber: undefined,
  region: undefined,
  district: undefined,
  address: undefined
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
            <div class="grid grid-cols-2 gap-5 mt-4">
              <CheckoutFormInput
                v-model="state.surname"
                label="Familiya"
                name="surname"
              />
              <CheckoutFormInput
                v-model="state.name"
                label="Ism"
                name="name"
              />
              <UFormField
                label="Telefon raqamingiz"
                name="phoneNumber"
              >
                <UInput
                  v-model="state.phoneNumber"
                  v-maska="'## ###-##-##'"
                  class="w-full"
                  variant="none"
                  placeholder="00 000-00-00"
                  :ui="{ leading: 'pointer-events-none', base: ' rounded-2xl p-4 pl-[128px] bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
                >
                  <template #leading>
                    <div class="flex items-center gap-2 shrink-0 cursor-pointer group pl-2">
                      <img
                        src="https://flagcdn.com/w40/uz.png"
                        alt="UZ"
                        class="w-6 h-4 object-cover rounded-sm"
                      >
                      <UIcon
                        name="i-heroicons-chevron-down-20-solid"
                        class="w-4 h-4 text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors"
                      />
                    </div>
                    <USeparator
                      class="mx-2.5 h-8"
                      orientation="vertical"
                    />
                    <p class="">
                      +998
                    </p>
                  </template>
                </UInput>
              </UFormField>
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
            <URadioGroup
              indicator="end"
              variant="card"
              default-value="System"
              :ui="{ fieldset: 'flex flex-row gap-5', item: 'w-full', container: 'hidden' }"
              :items="paymentTypes"
            >
              <template #label="{ item }">
                <pre>{{ item }}</pre>
              </template>
            </URadioGroup>
          </div>
        </UForm>
        <div
          class="p-6 rounded-3xl bg-secondary-50 lg:w-[400px] flex-shrink-0"
        />
      </div>
    </UContainer>
  </div>
</template>
