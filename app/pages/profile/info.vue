<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent, Form, TabsItem } from '@nuxt/ui'

type Schema = z.output<typeof schema>

const schema = z.object({
  fullName: z
    .string({ message: 'Ism va familiya majburiy' })
    .min(3, 'Ism va familiya kamida 3 ta belgidan iborat bo‘lishi kerak'),

  region: z
    .union([z.string(), z.number()], { message: 'Viloyat kiritilishi shart' }),

  district: z
    .union([z.string(), z.number()], { message: 'Tuman kiritilishi shart' }),

  address: z
    .string({ message: 'Manzil majburiy' })
    .min(5, 'Manzil kamida 5 ta belgidan iborat bo‘lishi kerak')

})

const tabs = ref<TabsItem[]>([
  {
    label: 'Erkak',
    value: 'male'
  },
  {
    label: 'Ayol',
    value: 'female'
  }
])
const activeTab = ref<'male' | 'female'>('male')

const state = reactive<Partial<Schema>>({
  fullName: undefined,
  region: undefined,
  district: undefined,
  address: undefined
})

const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  console.log(event.data)
}
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="text-black text-xl font-semibold">
        Ma’lumotlarim
      </h1>
    </div>
    <UForm
      ref="checkoutForm"
      class="w-full"
      :schema="schema"
      :state="state"
      @submit="onSubmit"
    >
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-4">
        <CheckoutFormInput
          v-model="state.fullName"
          label="To'liq ism"
          name="fullName"
          class="lg:col-span-2"
        />
        <CheckoutFormInput
          v-model="state.fullName"
          label="Tug’ilgan sana"
          name="fullName"
        />
        <UFormField
          label="Jins"
          :ui="{ label: 'text-base' }"
        >
          <UTabs
            v-model="activeTab"
            color="neutral"
            :content="false"
            :items="tabs"
            :ui="{ trigger: 'min-w-30', label: '', indicator: 'rounded-xl', list: 'rounded-2xl bg-muted h-[54px]' }"
          />
        </UFormField>
        <CheckoutFormInput
          v-model="state.fullName"
          label="Elektron pochta"
          name="fullName"
        />
        <UFormField
          label="Telefon raqamingiz"
          :ui="{ label: 'text-base' }"
        >
          <UInput
            v-maska="'## ###-##-##'"
            placeholder="00 000-00-00"
            variant="none"
            class="w-full"
            :ui="{ leading: 'pointer-events-none', base: 'rounded-2xl p-4 pl-32 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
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
                orientation="vertical"
                class="h-6 mx-2.5 "
              />
              <p>+998</p>
            </template>
          </UInput>
        </UFormField>
      </div>
    </UForm>
  </div>
</template>
