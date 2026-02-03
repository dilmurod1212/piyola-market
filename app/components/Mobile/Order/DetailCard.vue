<script setup lang="ts">
import type { IOrderCreateResponse, IOrderItem } from '~/types/order.types'
import { formatAmount } from '~/utils'

const { locale, t } = useI18n()
const localePath = useLocalePath()

interface Props {
  item: IOrderItem
  isFinished: boolean
}
const props = defineProps<Props>()
</script>

<template>
  <div>
    <div class="flex items-start gap-4">
      <div class="flex items-center shrink-0">
        <NuxtImg
          :src="item.product?.main_image"
          alt="Product"
          class="w-[75px] h-25 rounded-xl object-cover bg-secondary-200"
        />
      </div>
      <div class="grow flex-col h-full justify-between gap-1">
        <div class="flex flex-col gap-1">
          <p class="font-normal text-sm line-clamp-1">
            {{ item.product?.name[locale] }}
          </p>
          <div class="flex items-center gap-4">
            <p class="font-normal text-sm text-gray flex items-center gap-1">
              <UIcon
                name="i-heroicons-solid-swatch"
                class="h-[16px] w-[16px]"
              />
              <span class="inline-block mt-0.5">Jigarrang</span>
            </p>
            <p class="font-normal text-sm text-gray flex items-center gap-1">
              <IconSize class="text-base" />
              <span class="inline-block mt-0.5">
                43
              </span>
            </p>
          </div>
          <p class="font-normal text-sm text-gray">
            {{ t('checkout.quantity_with_count', { count: item.quantity }) }}
          </p>
        </div>
        <h2 class="text-lg font-semibold">
          {{ formatAmount(item.price) }} {{ t('common.sum') }}
        </h2>
      </div>
    </div>
    <AppButton
      v-if="isFinished"
      class="mt-2 h-10"
      :label="t('common.leave_review')"
      :to="localePath(`/profile/comments/${item.product?.slug}`)"
      color="gray"
      block
    />
  </div>
</template>
