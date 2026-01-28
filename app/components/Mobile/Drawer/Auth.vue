<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import AuthContent from '~/components/AuthContent.vue'

const authStore = useAuthStore()

const step = ref<'phone' | 'otp'>('phone')
</script>

<template>
  <UDrawer>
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
      </div>
    </template>
    <template #body>
      <UContainer class="">
        <AuthContent
          v-model="step"
          is-drawer
        />
      </UContainer>
    </template>
  </UDrawer>
</template>
