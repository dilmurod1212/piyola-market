<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { OrderService } from '~/services/order.api'
import type { IOrderCreateResponse } from '~/types/order.types'

const route = useRoute()
const overlay = useOverlay()
const localePath = useLocalePath()
const { t } = useI18n()

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

const order = ref<IOrderCreateResponse | null>(null)
const loading = ref(false)
const selectedRating = ref(0)

useSeoMeta({
  title: t('common.write_review')
})

definePageMeta({
  middleware: ['checker'],
  layout: 'default',
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})
onMounted(() => {
  fetchOrder()
})

async function fetchOrder() {
  loading.value = true
  try {
    const res = await OrderService.getMyOrder(String(route.params.id))
    order.value = res
    // await processOrder(res)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

watch(() => isSmaller.value, (value) => {
  if (!value)navigateTo(localePath('/profile/comments'))
})
</script>

<template>
  <div>
    <MobilePageHeader
      :title="t('common.write_review')"
    >
      <template #left>
        <UButton
          :to="localePath('/profile/comments')"
          icon="i-heroicons-x-mark"
          size="xl"
          class="rounded-full bg-muted"
          variant="ghost"
        />
      </template>
    </MobilePageHeader>
    <UContainer class="py-4 sm:py-6 rounded-2xl bg-white">
      <CommentModalBody
        v-model="selectedRating"
        :order="order"
        :loading="loading"
      />
    </UContainer>
  </div>
</template>
