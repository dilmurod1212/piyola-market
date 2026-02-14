<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { OrderService } from '~/services/order.api'
import type { IOrderCreateResponse } from '~/types/order.types'
import { ProductService } from '~/services/product.api'
import type { Product } from '~/types/product.types'

const route = useRoute()
const overlay = useOverlay()
const localePath = useLocalePath()
const { t } = useI18n()

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

const product = ref<Product | null>(null)
const loading = ref(false)
const selectedRating = ref(0)

useSeoMeta({
  title: t('common.write_review')
})

definePageMeta({
  middleware: ['checker'],
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})
onMounted(() => {
  if (route.query?.rate) selectedRating.value = Number(route.query.rate)
  fetchOrder()
})

async function fetchOrder() {
  loading.value = true
  try {
    product.value = await ProductService.getProduct(route.params.id as string)

    // await processOrder(res)
  } catch (error) {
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
        :product="product"
        :loading="loading"
      />
    </UContainer>
  </div>
</template>
