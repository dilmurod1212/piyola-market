<script setup lang="ts">
import { IconCamera } from '#components'
import RateIcons from '~/components/Common/RateIcons.vue'
import type { Product } from '~/types/product.types'
import { useFileUploader } from '~/composables/useFileUploader'
import { ReviewService } from '~/services/review.api'

const { t, locale } = useI18n()
const toast = useToast()
const { uploadMultipleFiles, isUploading } = useFileUploader()
const localePath = useLocalePath()

const props = defineProps<{
  product: Product
  loading: boolean
}>()

const hoveredRating = ref<number>(0)
const selectedRating = defineModel<number>({
  default: 0
})
const comment = ref<string>('')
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

const submitComment = async () => {
  const images: string[] = []

  if (files.value.length) {
    const results = await uploadMultipleFiles(files.value)

    for (const result of results) {
      if (result.success && result.data?.url) {
        images.push(result.data.url)
      }
    }

    if (images.length !== files.value.length) {
      console.error('Ba\'zi fayllar yuklanmadi')
      return
    }
  }

  try {
    isLoading.value = true
    const payload = {
      score: selectedRating.value,
      comment: comment.value,
      images
    }
    const res = await ReviewService.createReview(props.product.id, payload)
    toast.add({
      title: t('common.success'),
      description: res?.message,
      color: 'success' })
    navigateTo({ path: localePath('/profile/comments'), query: { status: 'rated' } })
  } catch (e) {
    toast.add({
      title: t('common.error'),
      description: e?.message,
      color: 'error' })
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div>
    <div v-if="loading">
      Loading...
    </div>
    <div
      v-else
      class=""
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
          <div class="flex items-center gap-3 text-sm text-gray">
            <span class="">{{ t('product.color') }}: Jigarrang</span>
            <span>{{ t('product.color') }}: 43</span>
          </div>
        </div>
      </div>

      <!-- Rating -->
      <div class="flex flex-col items-center mb-2 md:mb-4">
        <RateIcons v-model="selectedRating" />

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
        <h2 class="text-2xl font-semibold">
          {{ t('profile.overall_product_opinion') }}
        </h2>
        <UTextarea
          v-model="comment"
          :placeholder="t('profile.advantages')"
          :ui="{ base: 'bg-gray-50 px-4 py-2.5 rounded-2xl border border-transparent focus:border-gray transition-all' }"
          variant="none"
          class="w-full"
          autoresize
        />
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
        <div class="max-md:mt-4">
          <UCheckbox
            :label="t('profile.leave_anonymous_review')"
          />
        </div>
        <AppButton

          :loading="isUploading || isLoading"
          :disabled="!selectedRating"
          class="mt-4 md:hidden"
          block
          @click="submitComment"
        >
          <span v-if="isUploading">Fayllar yuklanmoqda</span>
          <span v-else-if="isLoading">Malumotlar jo'natilmoqda</span>
          <span v-else>{{ t('common.submit') }}</span>
        </AppButton>
      </div>
    </div>
  </div>
</template>
