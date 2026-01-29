<script setup lang="ts">
const { t } = useI18n()

const selectedRating = ref(0)
</script>

<template>
  <UModal
    :title="t('profile.did_you_like_product')"
    class="max-w-120 rounded-3xl"
    :close="{
      color: 'primary',
      variant: 'ghost',
      class: 'rounded-full border-none bg-[#F4F4F4]'
    }"
    :ui="{ title: 'text-2xl font-semibold', header: 'border-none', footer: 'border-none' }"
  >
    <template #body>
      <CommentModalBody v-model="selectedRating" />
    </template>
    <template #footer>
      <UButton
        :label="t('common.submit')"
        color="neutral"
        class="h-14 font-base rounded-2xl disabled:cursor-not-allowed!"
        :disabled="!selectedRating"
        block
      />
    </template>
  </UModal>
</template>
