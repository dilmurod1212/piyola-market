<script setup lang="ts">
import AuthContent from '~/components/AuthContent.vue'
import type { AuthResponse } from '~/types/auth.types'

const props = defineProps<{ isCheckout?: boolean, phone?: string, accountResponse?: AuthResponse }>()
const emits = defineEmits(['close'])

const step = ref<'phone' | 'otp'>('phone')
const isOpen = ref(false)

onMounted(() => {
  if (props.phone) step.value = 'otp'
})
const handleClose = () => {
  emits('close', true)
}
</script>

<template>
  <UDrawer
    v-model:open="isOpen"
    @close="handleClose"
  >
    <template #content>
      <div class="p-4 sm:p-6">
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
        </div>
        <div class="size-full">
          <AuthContent
            v-model="step"
            :phone-number="phone"
            :is-checkout="isCheckout"
            :account-response="accountResponse"
            is-drawer
            @closed="handleClose"
          />
        </div>
      </div>
    </template>
  </UDrawer>
</template>
