<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { UserService } from '~/services/user.api'
import { formatDateInput, formatPhone } from '~/utils'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { computed } from '#imports'

const { t } = useI18n()
const dayjs = useDayjs()
const toast = useToast()
const authStore = useAuthStore()
const localePath = useLocalePath()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

type Schema = z.output<typeof schema>

definePageMeta({
  middleware: ['checker'],
  layout: 'default',
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})

const schema = z.object({
  fullName: z
    .string({ message: t('profile.errors.name_required') })
    .min(3, t('profile.errors.name_min')),

  email: z
    .email(t('profile.errors.email_invalid')),
  phone: z
    .string({ message: t('profile.errors.phone_required') })
    .min(12, { message: t('profile.errors.phone_min') }),
  birthDate: z
    .string()
    .optional()
    .refine(
      val => !val || val.length === 10,
      { message: t('Tug‘ilgan sana to‘liq kiritilmagan') }
    ),

  gender: z
    .enum(['male', 'female'], { message: t('profile.errors.phone_required') }),

  address: z
    .string({ message: t('profile.errors.address_required') })
    .min(5, t('profile.errors.address_min'))
})

const user = computed(() => authStore.user)

const tabs = computed(() => [
  {
    label: t('profile.male'),
    value: 'male'
  },
  {
    label: t('profile.female'),
    value: 'female'
  }
])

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

const genders = computed(() => ({
  male: t('profile.male'),
  female: t('profile.female')
}))

const information = computed(() => ([
  {
    label: t('profile.full_name'),
    value: user.value?.name
  },
  {
    label: t('common.phone_number'),
    value: formatPhone(user.value?.phone || '')
  },
  {
    label: t('profile.birth_date'),
    value: user.value?.birth
  },
  {
    label: t('profile.gender'),
    value: genders.value[user.value?.gender || 'male']
  },
  {
    label: t('checkout.address'),
    value: user.value?.address
  }
]))

const activeTab = computed({
  get: () => state.gender || 'male',
  set: (v) => {
    state.gender = v
  }
})

const isLoading = ref<boolean>(false)
const checkoutForm = useTemplateRef('checkoutForm')

const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  const parseDate = (value: string) => {
    const [day, month, year] = value.split('/')

    return `${year}-${month}-${day}`
  }
  const { data } = event
  const formattedPhone = () => {
    const cleaned = data.phone.replace(/\D/g, '')
    return `998${cleaned}`
  }
  const payload = {
    name: data.fullName,
    email: data.email,
    phone: formattedPhone(),
    address: data.address,
    birth: data.birthDate ? parseDate(data.birthDate) : null,
    gender: data.gender
  }

  try {
    isLoading.value = true
    const res = await UserService.updateUser(payload)
    toast.add({
      title: res.message || t('common.success'),
      color: 'success'
    })
    authStore.setUser(res.user)
  } catch (e) {
    console.error(e)
    toast.add({ title: e?.message || t('common.error'), color: 'error' })
  } finally {
    isLoading.value = false
  }
}

useSeoMeta({
  title: t('profile.info_title')
})

watch(() => state.birthDate, (value) => {
  state.birthDate = formatDateInput(value)
}, { flush: 'sync' })

onMounted(() => {
  if (user.value) {
    state.phone = user.value.phone?.split('998')[1]
    state.fullName = user.value.name
    state.email = user.value.email
    state.address = user.value.address
    state.gender = user.value.gender
    state.birthDate = dayjs(user.value.birth).format('DD/MM/YYYY')
  }
})
</script>

<template>
  <div class="max-md:min-h-dvh flex flex-col max-md:pb-2">
    <MobilePageHeader
      :title="t('profile.info_title')"
      class="md:hidden"
    >
      <template #left>
        <UButton
          icon="i-lucide-arrow-left"
          size="xl"
          class="rounded-full bg-muted"
          variant="ghost"
          :to="localePath('/profile')"
        />
      </template>
    </MobilePageHeader>
    <div class="md:hidden ">
      <MobileProfileUserHeader
        orientation="vertical"
        class="rounded-2xl py-4 sm:py-6"
      />
      <UContainer class="rounded-2xl py-4 sm:py-6 bg-white mt-2">
        <div class="flex justify-between items-center mb-4">
          <h2 class="font-bold text-xl">
            {{ t('common.my_information') }}
          </h2>
          <UButton
            :to="localePath('/profile/info/edit')"
            variant="ghost"
            class="text-sm text-gray"
            icon="i-heroicons-solid-pencil-square"
            :label="t('common.edit')"
          />
        </div>
        <div class="space-y-3">
          <div
            v-for="item in information"
            :key="`user-info-${item.label}`"
            class="flex"
          >
            <span class="text-gray flex-1 font-normal  shrink-0">
              {{ item.label }}
            </span>
            <span class="flex-1 shrink-0">
              {{ item.value }}
            </span>
          </div>
        </div>
      </UContainer>
    </div>
    <div class="max-md:hidden p-4 md:p-6 rounded-3xl bg-secondary-50">
      <div class="mb-4 max-md:hidden">
        <h2 class="text-black text-xl font-bold">
          {{ $t('profile.info_title') }}
        </h2>
      </div>
      <UForm
        ref="checkoutForm"
        class="w-full"
        :schema="schema"
        :state="state"
        @submit="onSubmit"
      >
        <div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-4">
            <CheckoutFormInput
              v-model="state.fullName"
              :label="$t('profile.full_name')"
              name="fullName"
              class="lg:col-span-2"
            />
            <CheckoutFormInput
              v-model="state.birthDate"
              v-maska="'##/##/####'"
              :label="$t('profile.birth_date')"
              :placeholder="`__/__/____`"
              name="birthDate"
            />
            <UFormField
              :label="$t('profile.gender')"
              :ui="{ label: 'text-base' }"
              class="max-md:order-last"
            >
              <UTabs
                v-model="activeTab"
                color="neutral"
                :content="false"
                :items="tabs"
                size="xl"
                :ui="{ trigger: 'min-w-30', label: '', indicator: 'rounded-xl', list: 'rounded-2xl bg-muted md:h-[54px]' }"
              />
            </UFormField>
            <CheckoutFormInput
              v-model="state.email"
              :label="$t('profile.email')"
              name="email"
            />
            <UFormField
              :label="$t('profile.phone')"
              name="phone"
              :ui="{ label: 'text-base' }"
            >
              <UInput
                v-model="state.phone"
                v-maska="'## ###-##-##'"
                :placeholder="`00 000-00-00`"
                type="tel"
                variant="none"
                class="w-full"
                :ui="{ leading: 'pointer-events-none', base: 'rounded-2xl p-3 md:p-4 pl-32! bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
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
            <UFormField
              :label="$t('profile.address_name')"
              name="address"
              :ui="{ label: 'text-base' }"
            >
              <UInput
                v-model="state.address"
                class="w-full"
                variant="none"
                :placeholder="$t('profile.address_name')"
                :ui="{ base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
              />
            </UFormField>
          </div>
        </div>
      </UForm>
      <div class="flex justify-end mt-4 w-full">
        <AppButton
          type="submit"
          :loading="isLoading"
          :label="$t('profile.save')"
          class="max-md:w-full"
          @click="checkoutForm?.submit()"
        />
      </div>
    </div>
  </div>
</template>
