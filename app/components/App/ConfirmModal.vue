<script setup lang="ts">
const { t } = useI18n()

defineProps<{
  title?: string
  confirmText?: string
  cancelText?: string
  loading?: boolean
}>()
const isOpen = defineModel<boolean>('open', { default: false })

const emit = defineEmits(['confirm', 'cancel'])

const closeModal = () => {
  emit('cancel')
  isOpen.value = false
}
const confirm = () => {
  emit('confirm')
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :close="false"
    class="rounded-3xl max-w-[410px]"
  >
    <template #body>
      <div class="">
        <h3 class="text-lg sm:text-xl md:text-2xl font-semibold mb-5">
          {{ title || t('profile.logout_confirm') }}
        </h3>
        <div class="flex justify-end gap-3 w-full">
          <AppButton
            class="h-12!"
            :label="cancelText || $t('profile.logout_no')"
            color="gray"
            block
            @click="closeModal"
          />
          <AppButton
            :loading="loading"
            class="h-12!"
            :label="confirmText || $t('profile.logout_yes')"
            block
            @click="confirm"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
