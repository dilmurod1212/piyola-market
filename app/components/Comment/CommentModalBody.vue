<script setup lang="ts">
import { IconCamera } from '#components'
import RateIcons from '~/components/Common/RateIcons.vue'
import type { Product } from '~/types/product.types'
import { useFileUploader } from '~/composables/useFileUploader'
import { ReviewService } from '~/services/review.api'

import * as z from 'zod'

const { t, locale } = useI18n()
const toast = useToast()
const { uploadMultipleFiles, isUploading } = useFileUploader()
const localePath = useLocalePath()

type Schema = z.output<typeof schema>

const schema = z.object({
  comment: z
    .string({ message: t('profile.errors.comment_required') })
    .min(3, t('profile.errors.comment_min'))
})

const emits = defineEmits<{
  (e: 'close'): void
}>()
const props = defineProps<{
  isModal?: boolean
  product: Product
  loading: boolean
  rate?: number
}>()
const commentForm = useTemplateRef('commentForm')
const state = reactive<Partial<Schema>>({
  comment: ''
})

const hoveredRating = ref<number>(0)
const selectedRating = defineModel<number>({
  default: 0
})
const isLoading = ref(false)

const ratingText = ref<string[]>([
  '',
  t('profile.very_bad_product'),
  t('profile.bad_product'),
  t('profile.average_product'),
  t('profile.good_product'),
  t('profile.excellent_product')
])

const files = ref<File[]>([])

onMounted(async () => {
  if (props.rate) selectedRating.value = props.rate
})

const submitComment = () => {
  commentForm.value.validate().then(async () => {
    const images: string[] = []

    if (files.value.length) {
      const results = await uploadMultipleFiles(files.value)

      for (const result of results) {
        if (result.success && result.data?.url) {
          images.push(result.data.url)
        }
      }

      if (images.length !== files.value.length) {
        return
      }
    }

    try {
      isLoading.value = true
      const payload = {
        score: selectedRating.value,
        comment: state.comment,
        images
      }
      const res = await ReviewService.createReview(props.product.id, payload)
      toast.add({
        title: res?.message || t('common.success'),
        color: 'success',
        icon: 'i-heroicons-solid-check-circle'
      })
      if (props.isModal) emits('close')
      else
        navigateTo({ path: localePath('/profile/comments'), query: { status: 'rated' } })
    } catch (e) {
      console.error(e)
    } finally {
      isLoading.value = false
    }
  })
}
defineExpose({
  submitComment,
  isLoading,
  isUploading
})
</script>

<template>
  <div>
    <div
      v-if="loading"
      class="space-y-2"
    >
      <div class="rounded-2xl bg-white gap-4 flex">
        <USkeleton class="w-[75px] h-[100px] rounded-xl" />
        <div class="space-y-2 flex-1">
          <USkeleton class="h-4 w-full" />
          <USkeleton class="h-4 w-4/5" />
          <USkeleton class="h-4 w-2/5" />
        </div>
      </div>

      <div class="rounded-2xl bg-white space-y-2 mt-4">
        <USkeleton class="w-4/5 h-10 mx-auto rounded-xl" />
        <USkeleton class="w-3/5 h-5 mx-auto" />
        <USkeleton class="w-4/5 h-5 mt-8" />
        <USkeleton class="w-full h-20 mt-2 rounded-2xl" />
        <USkeleton class="w-full h-12 mt-4 rounded-2xl" />
        <USkeleton class="w-3/5 h-4 my-4" />
        <USkeleton class="w-full h-12 rounded-2xl" />
      </div>
    </div>
    <div
      v-else
    >
      <!-- Product Info -->
      <div class="flex gap-4 mb-6">
        <NuxtImg
          :src="product?.main_image"
          alt="Product"
          class="w-[75px] h-[100px] rounded-[12px] object-cover bg-gray-100"
        />
        <div class="flex-1">
          <p class="text-sm  mb-2">
            {{ product?.name[locale] }}
          </p>
          <!--          <div class="flex items-center gap-3 text-sm text-gray"> -->
          <!--            <span class="">{{ t('product.color') }}: Jigarrang</span> -->
          <!--            <span>{{ t('product.color') }}: 43</span> -->
          <!--          </div> -->
        </div>
      </div>

      <!-- Rating -->
      <div class="flex flex-col items-center mb-2 md:mb-4">
        <RateIcons
          v-model="selectedRating"
          v-model:hovered="hoveredRating"
        />

        <div>
          <span
            v-if="selectedRating || hoveredRating"
            class="text-sm text-gray-600"
          >{{ ratingText[hoveredRating || selectedRating] }}</span>
          <span
            v-else
            class="text-sm text-gray-600"
          >{{ t('profile.rate_product') }}</span>
        </div>
      </div>

      <div class="space-y-2">
        <h2 class="md:text-2xl font-semibold">
          {{ t('profile.overall_product_opinion') }}
        </h2>
        <UForm
          ref="commentForm"
          class="w-full"
          :schema="schema"
          :state="state"
        >
          <UFormField name="comment">
            <UTextarea
              v-model="state.comment"
              :placeholder="t('profile.advantages')"
              :ui="{ base: 'bg-gray-50 px-4 py-2.5 rounded-2xl border border-transparent focus:border-gray transition-all' }"
              variant="none"
              class="w-full"
              :maxlength="256"
              autoresize
            />
          </UFormField>
        </UForm>
        <CommentFIleUploder
          v-model:files="files"
          :max-files="6"
          class="w-full"
        >
          <UButton
            v-if="files.length < 6"
            :label="t('profile.add_image_or_video')"
            variant="ghost"
            class="h-14 font-base rounded-2xl bg-[#F1F1F1]"
            :icon="IconCamera"
            block
          />
        </CommentFIleUploder>
        <!--        <div class="max-md:mt-4"> -->
        <!--          <UCheckbox -->
        <!--            :label="t('profile.leave_anonymous_review')" -->
        <!--          /> -->
        <!--        </div> -->
        <AppButton
          v-if="!isModal"
          :loading="isUploading || isLoading"
          :disabled="!selectedRating"
          class="mt-4 md:hidden"
          block
          @click="submitComment"
        >
          <span v-if="isUploading">{{ t('common.uploading_files') }}</span>
          <span v-else-if="isLoading">{{ t('common.sending_data') }}</span>
          <span v-else>{{ t('common.submit') }}</span>
        </AppButton>
      </div>
    </div>
  </div>
</template>
