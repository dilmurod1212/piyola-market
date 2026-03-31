<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'

const props = defineProps<{
  product: Product
  currentSku: ProductSku | undefined
  currentPriceData: {
    price: number
    oldPrice: number | null
    discountLabel: string | null
  }
}>()

const { locale } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''

const isOriginal = computed((): boolean => props.product?.is_original)
</script>

<template>
  <div>
    <h1 class="text-lg md:text-xl lg:text-2xl font-medium text-neutral-900 leading-tight">
      <UBadge
        v-if="isOriginal"
        icon="i-heroicons-solid-check-badge"
        :ui="{ base: 'px-1 py-0.5 bg-secondary-300 gap-0.5 text-blue' }"
      >
        {{ 'Original' }}
      </UBadge> {{ getLoc(props.product.name) }}
    </h1>
  </div>
</template>
