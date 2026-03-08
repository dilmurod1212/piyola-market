<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { formatAmount } from '~/utils'
import { OrdersInfoModal } from '#components'

const { locale, t } = useI18n()
const overlay = useOverlay()
const orderModal = overlay.create(OrdersInfoModal)
const dayjs = useDayjs()

interface Props {
  order: IOrderCreateResponse
}
const props = defineProps<Props>()

const status = computed(() => ({
  title: props.order.status?.title_b2c[locale.value],
  color: props.order.status?.text_color,
  bgColor: props.order.status?.bg_color
}))

const orderInfo = computed(() => ([
  {
    label: t('order.order_number'),
    value: `№${props.order.id}`
  },
  {
    label: t('order.order_time'),
    value: dayjs(props.order.created_at).format('DD MMM YYYY. HH:mm')
  },
  {
    label: t('order.order_amount'),
    value: `${formatAmount(props.order.total_amount)} ${t('common.sum')}`
  }
]))

const productNamesLabel = computed(() => {
  const names: string[] = []
  props.order.items.forEach((item) => {
    names.push(item.product?.name[locale.value] || '')
  })
  return names.join(', ')
})
const openInfoModal = () => {
  orderModal.open({ order: props.order })
}
</script>

<template>
  <div class="rounded-2xl p-4 bg-white">
    <div class="flex-center-between w-full gap-3 flex-wrap-reverse">
      <div class="flex-y-center gap-8">
        <div
          v-for="info in orderInfo"
          :key="info.label"
        >
          <span class="text-gray text-xs uppercase font-normal">{{ info.label }}:</span>
          <p class="text-sm font-medium">
            {{ info.value }}
          </p>
        </div>
      </div>
      <UBadge
        :variant="status.bgColor ? 'solid' : 'outline'"
        class="rounded-full px-4"
        size="lg"
        :style="{ color: status.color, backgroundColor: status.bgColor }"
      >
        {{ status.title || 'Yaratilgan' }}
      </UBadge>
    </div>
    <USeparator class="my-4" />
    <div class="flex-center-between w-full gap-4">
      <div class="flex-1 flex gap-3">
        <div class="flex-y-center gap-3 shrink-0">
          <NuxtLinkLocale
            v-for="(item, index) in order.items.slice(0, 3)"
            :key="item.id"
            :to="{ path: `/products/${item.product?.slug}`, query: { skuId: item.sku.id } }"
            class="overflow-hidden relative rounded-lg"
          >
            <AppImg
              :src="item.sku.main_image"
              class="w-[70px] h-[93px] object-cover  hover:scale-105 transition-transform duration-300"
            />
            <div
              v-if="order.items.length > 3 && index === 2"
              class="absolute z-20 inset-0 bg-black/60 flex-center text-xs text-white backdrop-blur-sm"
              @click.stop.prevent="openInfoModal"
            >
              +{{ order.items.length - 2 }} {{ t('common.more') }}
            </div>
          </NuxtLinkLocale>
        </div>
        <div>
          <h3 class="line-clamp-2 text-sm font-medium">
            {{ productNamesLabel }}
          </h3>
          <p class="text-gray text-xs mt-2">
            {{ t('order.quantity') }}: {{ order.items.length }} {{ t('order.piece') }}
          </p>
        </div>
      </div>
      <AppButton
        :label="t('order.order_details')"
        color="gray"
        size="md"
        @click="openInfoModal"
      />
    </div>
  </div>
</template>
