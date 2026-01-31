<script setup lang="ts">
import { IconCamera } from '#components'
import RateIcons from '~/components/Common/RateIcons.vue'
import type { IOrderCreateResponse } from '~/types/order.types'

const { t } = useI18n()

defineProps<{
  order: IOrderCreateResponse
  loading: boolean
}>()

const hoveredRating = ref<number>(0)
const selectedRating = defineModel<number>({
  default: 0
})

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
          :src="order?.items[0].product.main_image"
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
        <div class="max-md:mt-4">
          <UCheckbox
            :label="t('profile.leave_anonymous_review')"
          />
        </div>
        <AppButton
          :label="t('common.submit')"
          :disabled="!selectedRating"
          class="mt-4 md:hidden"
          block
        />
      </div>
    </div>
  </div>
</template>
