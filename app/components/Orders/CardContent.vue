<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { useAuthStore } from '~/stores/auth'
import { formatPhone } from '~/utils'

interface Props {
  order: IOrderCreateResponse
}

const authStore = useAuthStore()
const user = computed(() => authStore.user)

defineProps<Props>()
</script>

<template>
  <div>
    <USeparator
      type="dashed"
      class="px-4"
    />
    <div class=" bg-[#F6F6F9] p-4">
      <div>
        <h3 class=" font-semibold ">
          Buyurtma tarkibi
        </h3>
        <div
          class="my-4 flex gap-3"
        >
          <NuxtImg
            v-for="item in order.items"
            :key="`order-item-${item.product_id}`"
            :src="item.product?.product_images[0]"
            class="w-14 h-[75px] rounded-xl border border-[#8F8FA1] object-cover size-full"
          />
        </div>
        <div class="flex items-center gap-2 ">
          <span class="text-sm font-normal leading-5 ">{{ order.items.length }} ta mahsulot</span>
          <span class="w-1 h-1 rounded-full bg-[#8F8FA1] inline-block" />
          <span class="text-sm font-normal leading-5 ">{{ formatAmount(order.total_amount) }} so’m</span>
        </div>
      </div>
      <USeparator
        type="dashed"
        class="my-4"
      />
      <div class="">
        <h3 class=" font-semibold  mb-4">
          Yetkazib berish
        </h3>

        <div class="space-y-4 text-sm">
          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Yetkazib berish manzili:
            </span>
            <span>
              {{ order.address }}
            </span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Buyurtmani qabul qiluvchi:
            </span>
            <span>{{ order.full_name }}</span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Telefon raqami:
            </span>
            <span>{{ formatPhone(user.phone) }}</span>
          </div>
        </div>
      </div>

      <USeparator
        type="dashed"
        class="my-4"
      />
      <div class="">
        <h3 class=" font-semibold  mb-4">
          To'lovlar
        </h3>

        <div class="space-y-4 text-sm">
          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              To'lov usuli:
            </span>
            <span> {{ order.payment_type }}</span>
          </div>

          <div
            v-if="order.payment_type === 'installment'"
            class="flex"
          >
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Oylik to'lov:
            </span>
            <span>6 980 so'mdan × {{ order.installment_months }} oy</span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              {{ $t('checkout.delivery_price') }}:
            </span>
            <span class="font-normal">{{ order.delivery_price && order.delivery_price.split('')[0] === '0' ? 'Bepul' : order.delivery_price }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
