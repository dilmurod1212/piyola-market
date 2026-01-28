<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { formatAmount } from '~/utils'

const { locale } = useI18n()

interface Props {
  order: IOrderCreateResponse
}
const props = defineProps<Props>()

const status = computed(() => ({
  title: props.order.status?.title_b2c[locale.value],
  color: props.order.status?.text_color,
  bgColor: props.order.status?.bg_color
}))
</script>

<template>
  <UCollapsible class="flex flex-col rounded-xl overflow-hidden w-full">
    <div class="p-4 bg-[#F6F6F9] flex justify-between items-center group">
      <div class="space-y-0.5 ">
        <h4 class="leading-6 text-black">
          {{ $t('common.order') }} №123456
          <span class="text-sm font-normal text-black/40">{{ $dayjs(order.created_at).format('DD MMM YYYY. HH:mm') }}</span>
        </h4>
        <UBadge
          variant="outline"
          class="rounded-full px-4"
          :style="{ color: status.color, backgroundColor: status.bgColor }"
        >
          {{ status.title || 'Yaratilgan' }}
        </UBadge>
      </div>
      <div class="space-y-0.5">
        <p class="leading-5 text-[#8F8FA1] text-sm font-normal m-0">
          {{ $t('checkout.order_price') }}
        </p>
        <h4 class="leading-6 text-black">
          {{ formatAmount(order.total_amount) }} so’m
        </h4>
      </div>
      <div class="flex justify-center items-center">
        <UButton
          color="neutral"
          variant="link"
          trailing-icon="i-lucide-chevron-down"
          :ui="{
            trailingIcon:
              'group-data-[state=open]:rotate-180 transition-transform duration-200 text-black text-2xl'
          }"
        />
      </div>
    </div>

    <template #content>
      <OrdersCardContent v-bind="{ order }" />
    </template>
  </UCollapsible>
</template>
