<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { useAuthStore } from '~/stores/auth'
import { formatPhone } from '~/utils'

interface Props {
  order: IOrderCreateResponse
}

const { t } = useI18n()
const authStore = useAuthStore()
const localePath = useLocalePath()
const user = computed(() => authStore.user)

const props = defineProps<Props>()

const paymentTypes = computed(() => ({
  online_payment: t('checkout.online_payment'),
  installment: t('checkout.installment')
}))

const handleReorder = () => {
  const { saveCheckoutPayload, clearCheckoutPayload } = useCheckout()
  clearCheckoutPayload()
  saveCheckoutPayload({
    items: props.order.items,
    installment: {
      active: false,
      duration: null
    }
  })
  navigateTo(localePath('/checkout'))
}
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
          {{ $t('order.orderContent') }}
        </h3>
        <div
          class="my-4 flex gap-3"
        >
          <NuxtLinkLocale
            v-for="item in order.items"
            :key="`order-item-${item.product_id}`"
            :to="{ path: `/products/${item.product?.slug}`, query: { skuId: item.sku.id } }"
            class="w-14 h-[75px] rounded-xl border border-gray overflow-hidden"
          >
            <NuxtImg
              :src="item.product?.product_images[0]"
              class=" object-cover size-full hover:scale-105 transition-transform duration-300"
            />
          </NuxtLinkLocale>
        </div>
        <div class="flex items-center gap-2 ">
          <span class="text-sm font-normal leading-5 ">{{ $t('order.productCount', { count: order.items.length }) }} </span>
          <span class="w-1 h-1 rounded-full bg-gray inline-block" />
          <span class="text-sm font-normal leading-5 ">{{ formatAmount(order.total_amount) }} {{ $t('common.sum') }}</span>
        </div>
      </div>
      <USeparator
        type="dashed"
        class="my-4"
      />
      <div class="">
        <h3 class=" font-semibold  mb-4">
          {{ $t('order.delivery') }}
        </h3>

        <div class="space-y-4 text-sm">
          <div class="flex">
            <span class="text-gray w-1/3 font-normal  shrink-0">
              {{ $t('checkout.delivery_address') }}:
            </span>
            <span>
              {{ order.address }}
            </span>
          </div>

          <div class="flex">
            <span class="text-gray w-1/3 font-normal  shrink-0">
              {{ $t('checkout.receiver') }}:
            </span>
            <span>{{ order.full_name }}</span>
          </div>

          <div class="flex">
            <span class="text-gray w-1/3 font-normal  shrink-0">
              {{ $t('order.phoneNumber') }}:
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
          {{ $t('order.payments') }}
        </h3>

        <div class="space-y-4 text-sm">
          <div class="flex">
            <span class="text-gray w-1/3 font-normal  shrink-0">
              {{ $t('order.paymentMethod') }}:
            </span>
            <span> {{ Object.hasOwn(paymentTypes, order.payment_type) ? paymentTypes[order.payment_type] : order.payment_type }}</span>
          </div>

          <div
            v-if="order.payment_type === 'installment'"
            class="flex"
          >
            <span class="text-gray w-1/3 font-normal  shrink-0">
              {{ $t('order.monthlyPayment') }}:
            </span>
            <span> {{ $t('common.from_amount', { amount: '6 980' }) }} × {{ order.installment_months }} oy</span>
          </div>

          <div class="flex">
            <span class="text-gray w-1/3 font-normal  shrink-0">
              {{ $t('checkout.delivery_price') }}:
            </span>
            <span class="font-normal">{{ order.delivery_price && order.delivery_price.split('')[0] === '0' ? $t('common.free') : order.delivery_price }}</span>
          </div>
        </div>
      </div>
      <div class="mt-4  flex justify-end gap-4">
        <AppButton
          :label="t('common.leave_review')"
          class="px-10"
          color="gray"
          size="md"
          :to="localePath('/profile/comments')"
        />
        <AppButton
          :label="$t('order.reorder')"
          class="px-10"
          size="md"
          @click="handleReorder"
        />
      </div>
    </div>
  </div>
</template>
