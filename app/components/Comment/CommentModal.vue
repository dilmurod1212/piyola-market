<script setup lang="ts">
import type { IReviewProduct } from '~/types/review.types'

const { t } = useI18n()
defineProps<{
  review: IReviewProduct
  rate?: number
}>()
const emits = defineEmits<{
  (e: 'close', val: boolean): void
}>()

const commentRef = useTemplateRef('commentRef')
const selectedRating = ref(0)

const handleClose = () => {
  emits('close', true)
}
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
    :ui="{ title: 'text-2xl font-semibold', header: 'border-none', footer: 'border-none', body: 'pb-0!' }"
  >
    <template #body>
      <CommentModalBody
        ref="commentRef"
        v-model="selectedRating"
        :is-modal="true"
        :product="review"
        :rate="rate"
        @close="handleClose"
      />
    </template>
    <template #footer>
      <AppButton
        :loading="commentRef?.isUploading || commentRef?.isLoading"
        :disabled="!selectedRating"
        block
        @click="commentRef?.submitComment"
      >
        <span v-if="commentRef?.isUploading">{{ t('common.uploading_files') }}</span>
        <span v-else-if="commentRef?.isLoading">{{ t('common.sending_data') }}</span>
        <span v-else>{{ t('common.submit') }}</span>
      </AppButton>
    </template>
  </UModal>
</template>
