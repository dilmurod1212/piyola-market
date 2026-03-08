<script setup lang="ts">
import type { IOrderCreateResponse } from '~/types/order.types'
import { OrderService } from '~/services/order.api'

const { locale, t } = useI18n()

const order = ref<IOrderCreateResponse | null>(null)
const images = ref<string[]>([])

const { status: fetchStatus } = await useAsyncData('active-order', async () => {
  const { data } = await OrderService.getOrders({ limit: 1, is_final: false })
  if (data?.length) {
    order.value = data[0] || null
    images.value = order.value?.items
      ?.map(item => item?.product?.main_image)
      .filter(Boolean) as string[] || []
  }
  return data
}, { server: false })

const isLoading = computed(() => fetchStatus.value === 'pending')
const status = computed(() => ({
  title: order.value?.status?.title_b2c[locale.value],
  color: order.value?.status?.text_color,
  bgColor: order.value?.status?.bg_color
}))
</script>

<template>
  <UContainer>
    <div
      v-if="isLoading && !order"
      class="bg-white rounded-[20px]"
    >
      <USkeleton class="w-full h-20 rounded-2xl" />
    </div>
    <NuxtLinkLocale
      v-if="order"
      :to="`/profile/orders/${order?.id}`"
      class="p-4 rounded-2xl bg-white flex-center-between"
    >
      <div class="space-y-1">
        <h2 class="text-sm font-medium">
          {{ t('common.order') }} №{{ order?.id }}
        </h2>
        <UBadge
          variant="subtle"
          class="rounded-full px-3 py-1 text-xs font-medium border-none"
          :style="{ color: status.color, backgroundColor: status.bgColor }"
        >
          {{ status.title || 'Yaratilgan' }}
        </UBadge>
      </div>
      <div
        v-if="images.length"
        class="flex items-center"
      >
        <NuxtImg
          v-for="(img, idx) in images.slice(0, 3)"
          :key="idx"
          :src="img"
          alt="Review image"
          class="w-9 h-12 rounded-lg object-cover not-first:-ml-4 border-2 border-white"
        />
      </div>
    </NuxtLinkLocale>
  </UContainer>
</template>
