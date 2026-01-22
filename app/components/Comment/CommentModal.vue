<script setup lang="ts">
import { IconCamera } from '#components'

const { t } = useI18n()

const hoveredRating = ref<number>(0)
const selectedRating = ref<number>(0)

const ratingText = ref<string[]>([
  '',
  t('profile.very_bad_product'),
  t('profile.bad_product'),
  t('profile.average_product'),
  t('profile.good_product'),
  t('profile.excellent_product')
])

const files = ref<File[]>([])

watch(() => files.value, (val) => {
  console.log(val)
})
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
      <div class=" max-w-md">
        <!-- Product Info -->
        <div class="flex gap-4 mb-6">
          <NuxtImg
            src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop"
            alt="Product"
            class="w-[75px] h-[100px] rounded-[12px] object-cover bg-gray-100"
          />
          <div class="flex-1">
            <p class="text-sm  mb-2">
              Silikon shippaklar, hammom, sauna, basseyn, SPA uchun, erkaklar va ayollar uchun, Xitoy
            </p>
            <div class="flex items-center gap-3 text-sm text-gray">
              <span class="">{{ t('product.color') }}: Jigarrang</span>
              <span>{{ t('product.color') }}: 43</span>
            </div>
          </div>
        </div>

        <!-- Rating -->
        <div class="flex flex-col items-center mb-6">
          <div class="flex gap-2 mb-2">
            <IconStar
              v-for="(item) in 5"
              :key="`comment-rating-${item}`"
              class="text-3xl md:text-4xl lg:text-[48px] text-[#D1D1D1] transition-colors"
              :class="[
                'cursor-pointer transition-colors',
                (hoveredRating >= item || selectedRating >= item) ? 'text-[#010101]!' : 'fill-[#D1D1D1] '
              ]"
              @mouseenter="hoveredRating = item"
              @mouseleave="hoveredRating = 0"
              @click="selectedRating = item"
            />
          </div>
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
            :placeholder="t('profile.advantages')"
            :ui="{ base: 'bg-gray-50 px-4 py-2.5 rounded-2xl border border-transparent focus:border-gray transition-all' }"
            variant="none"
            class="w-full"
            autoresize
          />
          <UTextarea
            :placeholder="t('profile.disadvantages')"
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
          <UCheckbox :label="t('profile.leave_anonymous_review')" />
        </div>
      </div>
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
