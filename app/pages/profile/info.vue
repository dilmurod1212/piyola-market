<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent, TabsItem } from '@nuxt/ui'
import { UserService } from '~/services/user.api'

type Schema = z.output<typeof schema>
definePageMeta({
  middleware: ['checker']
})
const schema = z.object({
  fullName: z
    .string({ message: 'Ism va familiya majburiy' })
    .min(3, 'Ism va familiya kamida 3 ta belgidan iborat bo‘lishi kerak'),

  // birthDate: z
  //   .string({ message: 'Tug‘ilgan sana majburiy' })
  //   .min(1, 'Tug‘ilgan sana majburiy'),
  //
  // gender: z.enum(['male', 'female'], {
  //   message: 'Jins tanlanishi kerak'
  // }),

  email: z
    .email('Email formati noto‘g‘ri'),

  phone: z
    .string({ message: 'Telefon raqam majburiy' })
    .min(12, { message: 'Telefon raqam 9 ta raqamdan iborat bo‘lishi kerak' }),

  // region: z.union([z.string(), z.number()], {
  //   message: 'Viloyat tanlanishi shart'
  // }),
  //
  // district: z.union([z.string(), z.number()], {
  //   message: 'Tuman tanlanishi shart'
  // }),

  address: z
    .string({ message: 'Manzil majburiy' })
    .min(5, 'Manzil kamida 5 ta belgidan iborat bo‘lishi kerak')
})

const toast = useToast()
const authStore = useAuthStore()
const user = computed(() => authStore.user)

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

const activeTab = computed({
  get: () => state.gender,
  set: v => (state.gender = v)
})

const state = reactive<Partial<Schema>>({
  fullName: '',
  birthDate: '',
  gender: 'male',
  email: '',
  phone: '',
  region: undefined,
  district: undefined,
  address: ''
})
const isLoading = ref<boolean>(false)

const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  const { data } = event
  const formattedPhone = () => {
    const cleaned = data.phone.replace(/\D/g, '')

    return `998${cleaned}`
  }
  const payload = {
    name: data.fullName,
    email: data.email,
    phone: formattedPhone(),
    address: data.address
  }

  try {
    isLoading.value = true
    const res = await UserService.updateUser(payload)
    toast.add({
      title: res.message || 'Muvaffaqiyatli',
      color: 'success'
    })
    authStore.setUser(res.user)
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

useSeoMeta({
  title: 'Ma’lumotlarim'
})
onMounted(() => {
  if (user.value) {
    state.phone = user.value.phone?.split('998')[1]
    state.fullName = user.value.name
    state.email = user.value.email
    state.address = user.value.address
  }
})
</script>

<template>
  <div>
    <div class="mb-4">
      <h2 class="text-black text-xl font-bold">
        Ma’lumotlarim
      </h2>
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
          v-model="state.birthDate"
          v-maska="'##/##/####'"
          label="Tug‘ilgan sana"
          placeholder="kk/oo/yyyy"
          name="birthDate"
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
          v-model="state.email"
          label="Elektron pochta"
          name="email"
        />
        <UFormField
          label="Telefon raqamingiz"
          name="phone"
          :ui="{ label: 'text-base' }"
        >
          <UInput
            v-model="state.phone"
            v-maska="'## ###-##-##'"
            placeholder="00 000-00-00"
            type="tel"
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
      <!--      <div class="mb-4 mt-6 flex justify-between items-center"> -->
      <!--        <h2 class="text-black text-xl"> -->
      <!--          Saqlangan manzillar -->
      <!--        </h2> -->
      <!--                <UButton -->
      <!--                  class="rounded-xl px-6" -->
      <!--                  size="xl" -->
      <!--                  variant="soft" -->
      <!--                  label="Yangi manzil qo’shish" -->
      <!--                /> -->
      <!--      </div> -->
      <UFormField
        label="Manzil nomi"
        name="address"
        :ui="{ label: 'text-base' }"
        class="mt-4"
      >
        <UInput
          v-model="state.address"
          class="w-full"
          variant="none"
          placeholder="Manzil nomi"
          :ui="{ base: 'rounded-2xl p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
        >
          <!--          <template #trailing> -->
          <!--            <UButton -->
          <!--              variant="ghost" -->
          <!--              class="rounded-xl" -->
          <!--              size="sm" -->
          <!--            > -->
          <!--              <IconEdit class="text-xl text-[#767F8C]" /> -->
          <!--            </UButton> -->
          <!--            <UButton -->
          <!--              variant="ghost" -->
          <!--              class="rounded-xl" -->
          <!--              size="sm" -->
          <!--            > -->
          <!--              <IconTrash class="text-xl text-[#767F8C]" /> -->
          <!--            </UButton> -->
          <!--          </template> -->
        </UInput>
      </UFormField>
      <div class="flex justify-end">
        <UButton
          type="submit"
          :loading="isLoading"
          label="Saqlash"
          class="h-12 mt-6 flex justify-center rounded-2xl min-w-40"
        />
      </div>
    </UForm>
  </div>
</template>
