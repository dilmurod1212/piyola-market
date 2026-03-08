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
    <NuxtLinkLocale
      :to="{ path: `/products/${item.product?.slug}`, query: { skuId: item.sku.id } }"
      class="flex items-start gap-4"
    >
      <div class="flex items-center shrink-0">
        <AppImg
          :src="item.sku.main_image"
          alt="Product"
          class="w-[75px] h-25 rounded-xl object-cover bg-secondary-200"
        />
      </div>
      <div class="grow flex-col h-full justify-between gap-1">
        <div class="flex flex-col gap-1">
          <p class="font-normal text-sm line-clamp-1">
            {{ item.product?.name[locale] }}
          </p>

          <p class="font-normal text-sm text-gray">
            {{ t('checkout.quantity_with_count', { count: item.quantity }) }}
          </p>
        </div>
        <div
          v-if="item.product?.characteristics.length"
          class="flex flex-wrap gap-4 text-gray text-sm font-normal leading-5"
        >
          <p
            v-for="attr in item.product?.characteristics"
            :key="attr.id"
          >
            {{ attr.attribute?.name[locale] }}: {{ attr.item?.name[locale] }}
          </p>
        </div>
        <h2 class="text-lg font-semibold">
          {{ formatAmount(item.sku.sale_price || item.sku.price) }} {{ t('common.sum') }}
        </h2>
      </div>
    </NuxtLinkLocale>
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
