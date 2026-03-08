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
const { currentPriceData } = toRefs(props)

const price = computed(() => currentPriceData.value.price)
const oldPrice = computed(() => currentPriceData.value.oldPrice)
const discountLabel = computed(() => currentPriceData.value.discountLabel)

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')
</script>

<template>
  <div>
    <h1 class="text-xl md:text-2xl font-medium text-neutral-900 leading-tight">
      <UBadge
        v-if="isOriginal"
        icon="i-heroicons-solid-check-badge"
        :ui="{ base: 'px-1 py-0.5 bg-[#3A7CFF] gap-0.5' }"
      >
        {{ 'Original' }}
      </UBadge> {{ getLoc(props.product.name) }}
    </h1>
    <!--    <div> -->
    <!--      <div class="flex items-center gap-3"> -->
    <!--        <div class="flex items-end gap-3"> -->
    <!--          <span class="text-xl md:text-2xl font-bold text-neutral-900 dark:text-white"> -->
    <!--            {{ formatPrice(price) }} {{ $t('common.sum') }} -->
    <!--          </span> -->
    <!--          <span -->
    <!--            v-if="oldPrice" -->
    <!--            class="md:text-xl text-neutral-400 line-through" -->
    <!--          > -->
    <!--            {{ formatPrice(oldPrice) }} {{ $t('common.sum') }} -->
    <!--          </span> -->
    <!--        </div> -->

    <!--        <span -->
    <!--          v-if="discountLabel" -->
    <!--          class="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-lg" -->
    <!--        > -->
    <!--          {{ discountLabel }} -->
    <!--        </span> -->
    <!--      </div> -->
    <!--    </div> -->
  </div>
</template>
