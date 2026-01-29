<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { formatAmount } from '~/utils'
import RateIcons from '~/components/Common/RateIcons.vue'

const { locale, t } = useI18n()

interface Props {
  order?: IOrderCreateResponse
}
const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'reorder'): void
  (e: 'view-details'): void
}>()

const status = computed(() => ({
  title: props.order.status?.title_b2c[locale.value],
  color: props.order.status?.text_color,
  bgColor: props.order.status?.bg_color
}))

// Birinchi 2 ta mahsulot rasmi
const productImages = computed(() => {
  return props.order.items?.slice(0, 1).map(item => item.product?.product_images[0]) || []
})
</script>

<template>
  <NuxtLinkLocale :to="`/profile/comments/24`">
    <UContainer class="bg-white rounded-2xl py-4 sm:py-6">
      <!-- Header: Status, Date, Images -->
      <div class="flex justify-between items-start gap-5">
        <div class="flex flex-col gap-1 sm:gap-2">
          <h2 class="font-semibold">
            {{ t('product.did_you_like') }}
          </h2>
          <!-- Order Number -->
          <h3 class="text-sm font-normal">
            {{ 'Erkaklar uchun yozgi plyaj kiyimlar to’plami' }}
          </h3>

          <RateIcons />

          <!-- Product Images (stacked) -->
        </div>
        <div class="flex items-center shrink-0">
          <NuxtImg
            src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop"
            alt="Product"
            class="w-[66px] h-[88px] rounded-xl object-cover bg-secondary-200"
          />
        </div>
      </div>
    </UContainer>
  </NuxtLinkLocale>
</template>
