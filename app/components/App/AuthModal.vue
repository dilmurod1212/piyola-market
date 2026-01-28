<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import AuthContent from '~/components/AuthContent.vue'

const authStore = useAuthStore()

const step = ref<'phone' | 'otp'>('phone')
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
      <AuthContent v-model="step" />
    </template>
  </UModal>
</template>
