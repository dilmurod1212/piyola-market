<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const localePath = useLocalePath()
const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('sm')

defineProps<{
  title?: string
  description?: string
  type?: 'product' | 'basket'
}>()

const shapes = {
  product: '/shape/empty-product.svg',
  basket: '/shape/empty-basket.svg'
}
</script>

<template>
  <div
    class="py-10 text-center"
  >
    <div class="w-full">
      <NuxtImg
        class="w-full max-w-[250px] mx-auto mb-4"
        :src="shapes[type] || '/shape/empty-product.svg'"
        alt="Empty favorites"
      />
    </div>
    <h2 class="text-xl font-bold dark:text-white mb-2">
      {{ title ?? $t('common.product_not_found') }}
    </h2>
    <p class="text-neutral-500 mb-6">
      {{ description ?? $t('common.no_data_yet') }}
    </p>
    <div>
      <AppButton
        :label="$t('common.go_to_catalog')"
        size="md"
        :to="localePath('/')"
        class="max-md:w-full inline-flex px-6"
      />
    </div>
  </div>
</template>
