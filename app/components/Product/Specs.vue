<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{
  product: Product
}>()

// Mock Specs
const specs = [
  { label: 'Артикул', value: '445326939' },
  { label: 'Состав', value: 'Составфлис; Искусственная Шерсть; Полиэстер' },
  { label: 'Сезон', value: 'Зима' },
  { label: 'Материал Подкладки', value: 'Флис' },
]
</script>

<template>
  <div>
    <!-- Tags -->
    <div class="mb-6">
      <UBadge color="gray" variant="soft" class="rounded-full px-4 py-1.5 text-sm">Xususiyatlar</UBadge>
    </div>

    <!-- Table -->
    <div class="flex flex-col gap-4 text-sm">
      <div 
        v-for="(spec, i) in specs" 
        :key="i"
        class="flex items-baseline"
      >
        <div class="text-neutral-400 w-1/3 md:w-1/2 border-b border-dotted border-neutral-300 dark:border-neutral-700 mb-1 pb-1">
          {{ spec.label }}
        </div>
        <div class="text-neutral-900 dark:text-white w-2/3 md:w-1/2 pl-4 font-medium">
          {{ spec.value }}
        </div>
      </div>
    </div>
  </div>
</template>
