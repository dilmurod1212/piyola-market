<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{
  product: Product
}>()
const { locale } = useI18n()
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
    <div class="text-2xl font-semibold text-primary-500 mb-4">Xususiyatlar</div>

    <!-- Table -->
    <div class="flex flex-col gap-4 text-sm font-medium">
      <div 
        v-for="(spec, i) in product.characteristics" 
        :key="i"
        class="flex items-baseline overflow-hidden"
      >
        <div class="text-[#8F8FA1] text-sm leading-5 whitespace-nowrap">
          {{ spec.label[locale] }}
        </div>
        <div class="min-w-[130px] border-b border-dashed border-[#EAEAEA] mx-2 relative top-[-4px]"></div>
        <div class="text-primary-500 text-sm leading-5">
          {{ spec.title[locale] }}
        </div>
      </div>
    </div>
  </div>
</template>
