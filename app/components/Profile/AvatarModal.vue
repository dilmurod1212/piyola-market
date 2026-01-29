<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <UModal
    :title="t('profile.new_avatar')"
    class="max-w-120 rounded-3xl"
    :close="{
      color: 'primary',
      variant: 'ghost',
      class: 'rounded-full border-none bg-[#F4F4F4]'
    }"
    :ui="{ title: 'text-2xl font-semibold', header: 'border-none', body: 'py-2', footer: 'border-none' }"
  >
    <template #body>
      <div class="">
        <ProfileAvatarModalContent />
      </div>
    </template>
  </UModal>
</template>
