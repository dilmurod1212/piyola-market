<script setup lang="ts">
import { AuthService } from '~/services/auth.api'
import { useAuthStore } from '~/stores/auth'
import type { AuthResponse } from '~/types/auth.types'
import type { Ref } from 'vue'

const authStore = useAuthStore()
const toast = useToast()

const step = ref<'phone' | 'otp'>('phone')
const phone = ref('')
const otp = ref([])
const hasAccountResponse: Ref<AuthResponse | null> = ref(null)
const loading = ref(false)
const timer = ref(60)
const timerInterval = ref<any>(null)
const error = ref('')

const formattedPhone = computed(() => {
  const cleaned = phone.value.replace(/\D/g, '')
  if (cleaned.startsWith('998')) {
    const match = cleaned.match(/^998(\d{2})(\d{3})(\d{2})(\d{2})$/)
    if (match) {
      return `+998 ${match[1]} ${match[2]}-${match[3]}-${match[4]}`
    }
  }
  return phone.value
})

const startTimer = () => {
  timer.value = 60
  if (timerInterval.value) clearInterval(timerInterval.value)
  timerInterval.value = setInterval(() => {
    if (timer.value > 0) {
      timer.value--
    } else {
      clearInterval(timerInterval.value)
    }
  }, 1000)
}

const handleSendOtp = async () => {
  const cleanedPhone = phone.value.replace(/\D/g, '')
  if (cleanedPhone.length < 9) {
    error.value = 'Raqam noto\'g\'ri'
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
  } catch (err: any) {
    // error.value = err.data?.message || 'Xatolik yuz berdi'
    // toast.add({
    //   title: 'Xatolik',
    //   description: error.value,
    //   color: 'error'
    // })
  } finally {
    loading.value = false
  }
}

const handleOtpInput = async (value: number[]) => {
  const code = value.join('')
  if (code.length < 4) return

  loading.value = true
  error.value = ''
  try {
    if (hasAccountResponse.value?.status) {
      const response = await AuthService.login(authStore.authPhone, code)
      authStore.setToken(response.access_token)
      authStore.setUser(response.user)
      authStore.closeModal()
    } else {
      const response = await AuthService.register(authStore.authPhone, code)
      authStore.setToken(response.access_token)
      authStore.setUser(response.user)
      authStore.closeModal()
    }

    if (authStore.pendingAction === 'checkout') {
      authStore.pendingAction = null
      navigateTo('/checkout')
    }

    toast.add({
      title: 'Muvaffaqiyatli',
      description: 'Tizimga kirdingiz',
      color: 'success'
    })
    // Reset state
    step.value = 'phone'
    phone.value = ''
    otp.value = []
  } catch ({ data }) {
    error.value = data?.message || 'Kod noto’g’ri, tekshirib qaytadan kiriting'
  } finally {
    loading.value = false
  }
}

const resendOtp = () => {
  if (timer.value === 0) {
    handleSendOtp()
  }
}

onUnmounted(() => {
  if (timerInterval.value) clearInterval(timerInterval.value)
})
</script>

<template>
  <UModal

    v-model:open="authStore.isAuthModalOpen"
    :ui="{
      content: 'sm:max-w-[480px] rounded-[24px] divide-none',
      header: 'sm:py-6 pb-0!',
      body: 'sm:pt-5 sm:pb-9 sm:px-6'
    }"
  >
    <template #header>
      <div class="flex items-center justify-between w-full">
        <div class="min-w-[40px]">
          <UButton
            v-if="step !== 'phone'"
            color="neutral"
            variant="ghost"
            icon="i-heroicons-arrow-left"
            class="rounded-full bg-[#F4F4F4]! dark:bg-neutral-800!"
            @click="step = 'phone'"
          />
        </div>
        <div class="min-w-[40px] flex justify-end">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-heroicons-x-mark"
            class="rounded-full bg-[#F4F4F4]! dark:bg-neutral-800!"
            @click="authStore.closeModal"
          />
        </div>
      </div>
    </template>
    <template #body>
      <div>
        <div
          v-if="step === 'phone'"
          class="space-y-5"
        >
          <div class="text-center">
            <h2 class="text-2xl font-semibold text-neutral-900 dark:text-white mb-2">
              {{ $t('auth.title') }}
            </h2>
          </div>
          <div>
            <label class="text-base font-medium text-[#474C54] mb-2 block">{{ $t('auth.phone_label') }}</label>
            <div class="flex items-center gap-3 rounded-2xl p-4 bg-gray-50 border border-transparent focus:border-gray transition-all focus-within:border-gray focus-within:ring-2 focus-within:ring-black dark:focus-within:ring-white">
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

              <div class="w-px h-6 bg-neutral-200 dark:bg-neutral-700" />

              <div class="flex items-center gap-2 flex-1">
                <span class="text-neutral-900 dark:text-white font-medium text-lg shrink-0">+998</span>
                <input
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
          <UButton
            block
            size="xl"
            color="neutral"
            class="h-12 bg-black! text-white! rounded-xl font-medium disabled:cursor-not-allowed!"
            :loading="loading"
            :disabled="phone.length !== 12"
            @click="handleSendOtp"
          >
            {{ $t('auth.get_code') }}
          </UButton>
        </div>

        <!-- Step 2: OTP -->
        <div
          v-else
          class="space-y-5 text-center"
        >
          <div>
            <h2 class="text-2xl font-semibold text-neutral-900 dark:text-white mb-2">
              {{ $t('auth.otp_title') }}
            </h2>
            <p class="text-sm text-neutral-500">
              {{ $t('auth.otp_sent', { phone: formattedPhone }) }}
            </p>
          </div>

          <div class="space-y-4">
            <UPinInput
              v-model="otp"
              :ui="{ base: `${error && 'text-red-500!'} w-10 h-12 md:w-14 md:h-16 rounded-xl md:rounded-2xl text-xl font-bold bg-gray-50 focus:bg-white border border-transparent focus:border-black transition-all duration-300`, root: 'gap-3' }"
              variant="ghost"
              type="number"
              size="lg"
              :length="4"
              otp
              autofocus
              :invalid="error"
              @complete="handleOtpInput"
            />

            <p
              v-if="error"
              class="text-sm text-red-500 font-medium"
            >
              {{ error }}
            </p>

            <div class="">
              <p
                v-if="timer > 0"
                class="text-sm text-neutral-500"
              >
                {{ $t('auth.resend_timer', { timer: timer.toString().padStart(2, '0') }) }}
              </p>
              <UButton
                v-else
                variant="subtle"
                color="neutral"
                class="bg-neutral-100! text-neutral-900! rounded-xl w-full h-12"
                @click="resendOtp"
              >
                {{ $t('auth.resend_code') }}
              </UButton>
            </div>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
