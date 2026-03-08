<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { formatAmount } from '~/utils'

const { locale, t } = useI18n()
const localePath = useLocalePath()

interface Props {
  order: IOrderCreateResponse
  tab: 'active' | 'finished'
}
const props = defineProps<Props>()

const status = computed(() => ({
  title: props.order.status?.title_b2c[locale.value],
  color: props.order.status?.text_color,
  bgColor: props.order.status?.bg_color
}))

const productImages = computed(() => {
  return props.order.items?.slice(0, 3).map(item => item.sku.main_image) || []
})
const handleNavigate = (id: number) => {
  navigateTo({ query: { status: props.tab }, path: localePath(`/profile/orders/${id}`) })
}

const handleReorder = () => {
  const { saveCheckoutPayload, clearCheckoutPayload } = useCheckout()
  clearCheckoutPayload()
  saveCheckoutPayload({
    items: props.order.items.map(item => ({ ...item, product_sku: item.sku })),
    installment: {
      active: false,
      duration: null
    }
  })
  navigateTo(localePath('/checkout'))
}
</script>

<template>
  <div class="bg-white rounded-[20px] p-4 sm:p-6">
    <div class="flex justify-between items-start gap-4">
      <div class="flex flex-col gap-2 sm:gap-3">
        <div class="flex items-center gap-2 flex-wrap">
          <UBadge
            :variant="status.bgColor ? 'solid' : 'outline'"
            class="rounded-full px-3 py-1 text-xs font-medium border-none"
            :style="{ color: status.color, backgroundColor: status.bgColor }"
          >
            {{ status.title || 'Yaratilgan' }}
          </UBadge>
          <span class="text-sm text-neutral-400">
            {{ $dayjs(order.created_at).format('DD MMM. YYYY') }}
          </span>
        </div>
        <!-- Order Number -->
        <h3 class="text-base ">
          {{ $t('common.order') }} №{{ order.id }}
        </h3>

        <!-- Price -->
        <p class="text-base font-semibold text-neutral-900">
          {{ formatAmount(order.total_amount) }} {{ t('common.sum') }}
        </p>

      <!-- Product Images (stacked) -->
      </div>
      <div class="flex items-center shrink-0">
        <AppImg
          v-for="(img, idx) in productImages"
          :key="idx"
          :src="img"
          alt="Product"
          class="w-[66px] h-[88px] rounded-xl object-cover not-first:-ml-6 border-2 border-white bg-secondary-200"
        />
      </div>
    </div>

    <!-- Actions -->
    <div class="flex items-center gap-3 mt-4">
      <AppButton
        v-if="tab === 'finished'"
        :label="$t('order.reorder')"
        block
        color="gray"
        @click="handleReorder"
      />
      <AppButton
        v-if="tab === 'finished'"
        :label="$t('order.view_details')"
        block
        @click="handleNavigate(order.id) "
      />
      <AppButton
        v-if="tab === 'active'"
        :label="$t('common.order_details')"
        color="gray"
        block
        @click="handleNavigate(order.id)"
      />
    </div>
  </div>
</template>
