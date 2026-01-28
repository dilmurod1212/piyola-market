<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const { t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()
const overlay = useOverlay()

const handleLogout = () => {
  authStore.logout()
  overlay.closeAll()
  navigateTo(localePath('/'))
}
</script>

<template>
  <UModal
    :close="false"
    class="rounded-3xl max-w-[410px]"
  >
    <template #body>
      <div class="">
        <h3 class="text-lg sm:text-xl md:text-2xl font-semibold mb-5">
          {{ t('profile.logout_confirm') }}
        </h3>
        <div class="flex justify-end gap-3 w-full">
          <AppButton
            :label="$t('profile.logout_no')"
            color="gray"
            block
            @click="overlay.closeAll()"
          />
          <AppButton
            :label="$t('profile.logout_yes')"
            block
            @click="handleLogout"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
