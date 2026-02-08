<script setup lang="ts">
import AuthContent from '~/components/AuthContent.vue'

const step = ref<'phone' | 'otp'>('phone')
</script>

<template>
  <UDrawer>
    <template #content>
      <div class="p-4 sm:p-6">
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
        <div class="size-full">
          <AuthContent
            v-model="step"
            is-drawer
          />
        </div>
      </div>
    </template>
  </UDrawer>
</template>
