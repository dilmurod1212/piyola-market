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
const overlay = useOverlay()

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

const activeTab = computed({
  get: () => state.gender || 'male',
  set: (v) => {
    state.gender = v
  }
})

const isStateUpdate = ref<boolean>(false)
const isLoading = ref<boolean>(false)
const checkoutForm = useTemplateRef('checkoutForm')

useSeoMeta({
  title: t('profile.info_title')
})

onMounted(() => {
  if (user.value) {
    state.phone = user.value.phone?.split('998')[1]
    state.fullName = user.value.name
    state.email = user.value.email
    state.address = user.value.address
    state.gender = user.value.gender
    state.birthDate = dayjs(user.value.birth).format('DD/MM/YYYY')

    setTimeout(() => {
      watch(() => state, () => {
        isStateUpdate.value = true
      }, { deep: true, once: true })
    }, 300)
  }
})
watch(() => state.birthDate, (value) => {
  state.birthDate = formatDateInput(value)
}, { flush: 'sync' })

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
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    overlay.closeAll()
    authStore.setUser(res.user)
  } catch (e) {
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <UModal
    :title="t('common.edit_information')"
    :ui="{
      content: 'sm:max-w-[600px] rounded-3xl divide-none',
      title: 'text-2xl font-semibold',
      close: 'rounded-full'
    }"
  >
    <template #body>
      <UForm
        ref="checkoutForm"
        class="w-full"
        :schema="schema"
        :state="state"
        @submit="onSubmit"
      >
        <div class="grid grid-cols-2 gap-6">
          <CheckoutFormInput
            v-model="state.fullName"
            :label="$t('profile.full_name')"
            name="fullName"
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
              :ui="{ leading: 'pointer-events-none', base: 'text-base rounded-2xl p-3 md:p-4 md:py-3.5 pl-32! bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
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
                <p class="text-base">
                  +998
                </p>
              </template>
            </UInput>
          </UFormField>
          <CheckoutFormInput
            v-model="state.email"
            class="col-span-2"
            :label="$t('profile.email')"
            name="email"
          />
        </div>
        <AppButton
          class="mt-6"
          type="submit"
          :loading="isLoading"
          :disabled="!isStateUpdate"
          :label="$t('profile.save')"
          block
          size="md"
          @click="checkoutForm?.submit()"
        />
      </UForm>
    </template>
  </UModal>
</template>
