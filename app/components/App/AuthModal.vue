<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import AuthContent from '~/components/AuthContent.vue'
import type { AuthResponse } from '~/types/auth.types'

type Step = 'phone' | 'otp'
const authStore = useAuthStore()
const props = defineProps<{ isCheckout?: boolean, phone?: string, accountResponse?: AuthResponse }>()
const emits = defineEmits(['close'])

const step = ref<Step>('phone')

onMounted(() => {
  if (props.phone) step.value = 'otp'
})
const handleClose = () => {
  emits('close', true)
}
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
            v-if="step !== 'phone' && !phone"

            variant="ghost"
            icon="i-heroicons-arrow-left"
            class="rounded-full bg-[#F4F4F4]! dark:bg-neutral-800!"
            @click="step = 'phone'"
          />
        </div>
        <div class="min-w-[40px] flex justify-end">
          <UButton

            variant="ghost"
            icon="i-heroicons-x-mark"
            class="rounded-full bg-[#F4F4F4]! dark:bg-neutral-800!"
            @click="authStore.closeModal"
          />
        </div>
      </div>
    </template>
    <template #body>
      <AuthContent
        v-model="step"
        :phone-number="phone"
        :is-checkout="isCheckout"
        :account-response="accountResponse"
        @closed="handleClose"
      />
    </template>
  </UModal>
</template>
