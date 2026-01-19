<script setup lang="ts">
import type { IOrderCreateResponse, IOrderDetail } from '~/types/order.types'
import { formatAmount } from '~/utils'

interface Props {
  order: IOrderCreateResponse
}
const props = defineProps<Props>()
</script>

<template>
  <UCollapsible class="flex flex-col rounded-xl overflow-hidden w-full">
    <div class="p-4 bg-[#F6F6F9] flex justify-between items-center group">
      <div class="space-y-0.5 ">
        <h4 class="leading-6 text-black">
          Buyurtma №123456
          <span class="text-sm font-normal text-black/40">{{ $dayjs(order.created_at).format('DD MMM YYYY г. HH:mm') }}</span>
        </h4>
        <UBadge
          variant="outline"
          class="rounded-full px-4"
        >
          {{ order.status || 'Yaratilgan' }}
        </UBadge>
      </div>
      <div class="space-y-0.5">
        <p class="leading-5 text-[#8F8FA1] text-sm font-normal m-0">
          Buyurtma narxi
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
