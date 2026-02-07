<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <UDrawer>
    <template #content>
      <UContainer class="py-4 sm:py-6">
        <div class="">
          <h2 class="text-xl font-semibold">
            {{ t('profile.upload_or_choose_avatar') }}
          </h2>
        </div>
        <ProfileAvatarModalContent />
      </UContainer>
    </template>
  </UDrawer>
</template>
