<script setup lang="ts">
import { AuthService } from '~/services/auth.api'
import { useAuthStore } from '~/stores/auth'
import type { AuthResponse } from '~/types/auth.types'
import { formatPhone } from '~/utils'

const { t } = useI18n()
const toast = useToast()
const authStore = useAuthStore()

interface IActionName {
  order: string
  checkout: string
}

const props = withDefaults(defineProps<{
  isDrawer?: boolean
  isCheckout?: boolean
  phoneNumber?: string
  accountResponse?: AuthResponse
}>(), {
  isDrawer: false
})

const localePath = useLocalePath()
const emits = defineEmits(['closed'])
const inputRef = useTemplateRef('inputRef')
const step = defineModel<'phone' | 'otp'>()
const phone = ref('')
const otp = ref([])
const hasAccountResponse: Ref<AuthResponse | null> = ref(null)
const loading = ref(false)
const timer = ref(60)
const timerInterval = ref<any>(null)
const error = ref('')

const pendingActions: IActionName = {
  checkout: localePath('/checkout'),
  order: localePath('/profile/orders')
}

const isExpiredTime = computed(() => timer.value > 0)

watch(() => step.value, () => {
  otp.value = []
})
const startTimer = () => {
  timer.value = 60
  if (timerInterval.value) clearInterval(timerInterval.value)
  timerInterval.value = setInterval(() => {
    if (timer.value > 0) {
      timer.value--
    } else {
      if (timerInterval.value)
        clearInterval(timerInterval.value)
    }
  }, 1000)
}

const handleSendOtp = async () => {
  const cleanedPhone = phone.value.replace(/\D/g, '')
  if (cleanedPhone.length < 9) {
    error.value = t('auth.error_phone')
    return
  }

  loading.value = true
  error.value = ''
  try {
    const fullPhone = cleanedPhone.startsWith('998') ? cleanedPhone : `998${cleanedPhone}`
    hasAccountResponse.value = await AuthService.hasAccount(fullPhone)
    await AuthService.sendCode(fullPhone)
    step.value = 'otp'
    authStore.authPhone = fullPhone
    startTimer()
  } finally {
    loading.value = false
  }
}

const handleOtpInput = async () => {
  const code = otp.value.join('')
  if (code.length < 4) return

  loading.value = true
  error.value = ''
  try {
    if (hasAccountResponse.value?.status) {
      const response = await AuthService.login(authStore.authPhone, code)
      authStore.setToken(response.access_token)
      authStore.setUser(response.user)
      if (!props.isCheckout)
        authStore.closeModal()
    } else {
      const response = await AuthService.register(authStore.authPhone, code)
      authStore.setToken(response.access_token)
      authStore.setUser(response.user)
      if (!props.isCheckout)
        authStore.closeModal()
    }

    if (authStore.pendingAction && Object.hasOwn(pendingActions, authStore.pendingAction)) {
      navigateTo(pendingActions[authStore.pendingAction])
      authStore.pendingAction = null
    }
    if (props.isCheckout) emits('closed')
    toast.add({
      title: t('auth.success_login'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    // Reset state
    step.value = 'phone'
    phone.value = ''
    otp.value = []
  } catch ({ data }) {
    error.value = data?.message || t('error_otp')
  } finally {
    loading.value = false
  }
}

const resendOtp = () => {
  if (timer.value === 0) {
    handleSendOtp()
  }
}

onMounted(() => {
  inputRef.value?.focus()
  if (props.phoneNumber && props.accountResponse) {
    phone.value = props.phoneNumber
    hasAccountResponse.value = props.accountResponse
    startTimer()
  }
})

onUnmounted(() => {
  if (timerInterval.value) clearInterval(timerInterval.value)
})
</script>

<template>
  <div
    :class="{ ' min-h-[50dvh] h-full flex flex-col': isDrawer }"
  >
    <div
      v-if="step === 'phone'"
      class="flex flex-col gap-4 grow"
    >
      <div>
        <div class="text-center">
          <h2 class="text-xl md:text-2xl font-semibold mb-2">
            {{ $t('auth.title') }}
          </h2>
        </div>
        <div>
          <label class="text-base max-md:text-center text-gray md:text-[#474C54] mb-2 block">{{ $t('auth.phone_label') }}</label>
          <div class="flex items-center gap-3 rounded-2xl p-2 px-4 md:p-4 bg-gray-50 border border-transparent focus:border-gray transition-all focus-within:border-gray focus-within:ring-1 focus-within:ring-black ">
            <div class="flex items-center gap-2 shrink-0 cursor-pointer group">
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
              class="h-6"
            />
            <div class="flex items-center gap-2 flex-1">
              <span class="text-neutral-900 dark:text-white font-medium text-lg shrink-0">+998</span>
              <input
                ref="inputRef"
                v-model="phone"
                v-maska="'## ###-##-##'"
                type="tel"
                placeholder="00 000-00-00"
                class="flex-1 bg-transparent outline-none text-neutral-900 dark:text-white text-lg placeholder:text-neutral-300"
                @keyup.enter="handleSendOtp"
              >
            </div>
          </div>
        </div>
      </div>
      <div
        class="mt-auto"
        :class="{ '': isDrawer }"
      >
        <AppButton
          :label="$t('auth.get_code')"
          block
          :loading="loading"
          :disabled="phone.length !== 12"
          @click="handleSendOtp"
        />
      </div>
    </div>

    <!-- Step 2: OTP -->
    <div
      v-else
      class="flex flex-col gap-4 grow"
      :class="{ '': isDrawer }"
    >
      <div class="space-y-3 md:space-y-4 text-center ">
        <div>
          <h2 class="text-xl md:text-2xl font-semibold  mb-2">
            {{ $t('auth.otp_title') }}
          </h2>
          <p class="font-normal">
            {{ $t('auth.otp_sent', { phone: formatPhone(phone) }) }}
          </p>
        </div>

        <div class="space-y-3 md:space-y-4">
          <UPinInput
            v-model="otp"
            :ui="{ base: `${error && 'text-red-500!'} w-10 h-12 md:w-14 md:h-16 rounded-xl md:rounded-2xl text-xl font-bold bg-gray-50 focus:bg-white border border-transparent focus:border-black transition-all duration-300`, root: 'gap-3' }"
            variant="ghost"
            type="number"
            inputmode="numeric"
            pattern="[0-9]*"
            size="lg"
            :length="4"
            otp
            autofocus
            autocomplete="one-time-code"
            :invalid="error"
            @complete="!isDrawer ?handleOtpInput():null"
          />

          <p
            v-if="error"
            class="text-sm text-red-500 font-medium"
          >
            {{ error }}
          </p>

          <div class="">
            <p
              v-if="isExpiredTime"
              class="text-sm text-neutral-500"
            >
              {{ $t('auth.resend_timer', { timer: timer.toString().padStart(2, '0') }) }}
            </p>
            <UButton
              v-else
              variant="ghost"
              class="rounded-xl"
              size="lg"
              :label="t('auth.resend_code')"
              @click="resendOtp"
            />
          </div>
        </div>
      </div>
      <div
        v-if="isDrawer"
        class="mt-auto"
        :class="{ '': isDrawer }"
      >
        <AppButton
          :label="$t('common.continue')"
          block
          :loading="loading"
          :disabled="otp.length !== 4"
          @click="handleOtpInput"
        />
      </div>
    </div>
  </div>
</template>
