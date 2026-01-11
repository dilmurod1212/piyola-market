<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{
  product: Product
}>()

const { locale } = useI18n()

// Mocking variants for now as API structure for colors/sizes is generic 'characteristics'
// In real app, we'd parse props.product.characteristics or skus
const colors = ref([
  { name: 'Brown', value: '#A0522D', selected: true },
  { name: 'Pink', value: '#FFC0CB', selected: false },
  { name: 'Black', value: '#000000', selected: false }
])

const sizes = ref([
  { name: '32', available: true },
  { name: '36', available: true },
  { name: '40', available: true }
])

const selectedSize = ref('32')

const price = computed(() => {
  const mainSku = props.product.skus?.[0]
  return mainSku ? Number(mainSku.sale_price || mainSku.price) : 0
})

const oldPrice = computed(() => {
   const mainSku = props.product.skus?.[0]
   return mainSku && mainSku.sale_price ? Number(mainSku.price) : null
})

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

// Installment Calculator logic (Mock)
const installmentPeriod = ref(24)
const monthlyPayment = computed(() => {
  return Math.round(price.value / 24 * 1.2) // Mock 20% markup example
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white leading-tight mb-2">
        {{ (props.product.name as any)[locale] }}
      </h1>
      
      <div class="flex items-center gap-4 text-sm">
        <div class="flex items-center text-yellow-400">
          <UIcon name="i-heroicons-star-solid" class="w-5 h-5" />
          <span class="ml-1 text-neutral-900 dark:text-white font-medium">4.8</span>
          <span class="mx-1 text-neutral-400">•</span>
          <span class="text-primary-500 underline cursor-pointer">15 Reviews</span>
        </div>
        <!-- Share/Wishlist buttons could go here -->
      </div>
    </div>

    <!-- Variants: Color -->
    <div>
      <div class="text-sm font-medium text-neutral-500 mb-3">
        Color: <span class="text-neutral-900 dark:text-white font-bold">Brown</span>
      </div>
      <div class="flex gap-3">
        <!-- Using mocks or SKU images -->
        <button
          v-for="color in colors"
          :key="color.name"
          class="w-16 h-20 rounded-[12px] overflow-hidden border-2 transition-all relative"
          :class="color.selected ? 'border-primary-500' : 'border-transparent hover:border-neutral-200'"
        >
          <!-- Ideally these are variant images from SKUs -->
          <NuxtImg src="/placeholder.png" class="w-full h-full object-cover" />
        </button>
      </div>
    </div>

    <!-- Variants: Size -->
    <div>
      <div class="text-sm font-medium text-neutral-500 mb-3">
        Select Size:
      </div>
      <div class="flex flex-wrap gap-3">
        <button
          v-for="size in sizes"
          :key="size.name"
          @click="selectedSize = size.name"
          class="min-w-[48px] h-[36px] px-3 flex items-center justify-center rounded-full text-sm font-medium transition-all"
          :class="selectedSize === size.name 
            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' 
            : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200'"
        >
          {{ size.name }}
        </button>
        
        <button class="w-[36px] h-[36px] flex items-center justify-center rounded-full bg-primary-500 text-white shadow-lg shadow-primary-500/30">
           <UIcon name="i-heroicons-sparkles" class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Price Card -->
    <div class="p-5 rounded-[24px] bg-neutral-50 dark:bg-neutral-800/50 flex flex-col gap-4">
      <div class="text-sm text-neutral-500">Narxi</div>
      <div class="flex items-end gap-3">
        <span class="text-3xl font-bold text-neutral-900 dark:text-white">
          {{ formatPrice(price) }} so'm
        </span>
        <span v-if="oldPrice" class="text-lg text-neutral-400 line-through mb-1">
          {{ formatPrice(oldPrice) }} so'm
        </span>
      </div>

      <!-- Installment -->
      <div class="bg-white dark:bg-neutral-800 rounded-[16px] p-3 border border-neutral-100 dark:border-neutral-700">
        <div class="text-xs text-neutral-500 mb-2">Muddatli to'lov</div>
        <div class="flex gap-2 mb-3 overflow-x-auto scrollbar-hide">
          <button v-for="m in [24, 12, 6, 3]" :key="m"
             @click="installmentPeriod = m"
             class="px-3 py-1.5 rounded-[8px] text-xs font-medium whitespace-nowrap transition-colors"
             :class="installmentPeriod === m ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600'"
          >
            {{ m }} oy
          </button>
        </div>
        <div class="font-bold text-neutral-900 dark:text-white">
          {{ formatPrice(monthlyPayment) }} so'm / {{ installmentPeriod }} oy
        </div>
      </div>

      <!-- Actions -->
      <div class="grid grid-cols-2 gap-3 mt-2">
        <UButton
          color="black"
          variant="solid"
          size="xl"
          class="justify-center rounded-[14px]"
          ui="{ rounded: 'rounded-[14px]' }"
        >
          Add to Card
        </UButton>
        <UButton
          color="gray"
          variant="solid"
          size="xl"
          class="justify-center rounded-[14px]"
        >
          Checkout Now
        </UButton>
      </div>
    </div>
  </div>
</template>
