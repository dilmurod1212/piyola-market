<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{
  product: Product
}>()

// Mock Reviews
const reviews = [
  { id: 1, user: 'User Name', date: '27 June, 2025', rating: 5, comment: 'Razmeri mos keldi zo\'r ekan', cons: 'Kamchiliklari yo\'q' },
  { id: 2, user: 'User Name', date: '22 June, 2025', rating: 4, comment: 'Yaxshi, lekin biroz kech keldi', cons: 'Yetkazib berish sekin' },
]

// Mock Photos
const photos = [
  '/placeholder.png', '/placeholder.png', '/placeholder.png', '/placeholder.png'
]
</script>

<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Отзывы</h2>
    
    <div class="flex items-center gap-4 mb-8">
      <div class="flex items-center gap-2">
        <span class="text-4xl font-bold">4.8</span>
        <UIcon name="i-heroicons-star-solid" class="w-6 h-6 text-black dark:text-white" />
      </div>
      <div class="text-neutral-500 text-sm">
        18 Ratings • 15 Reviews
      </div>
    </div>

    <!-- Review Photos -->
    <div class="flex gap-3 overflow-x-auto mb-8 pb-2">
      <div v-for="(photo, i) in photos" :key="i" class="w-16 h-16 rounded-[12px] bg-neutral-100 overflow-hidden shrink-0">
         <NuxtImg :src="photo" class="w-full h-full object-cover" />
      </div>
    </div>

    <!-- Review List -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div 
        v-for="review in reviews" 
        :key="review.id"
        class="bg-white dark:bg-neutral-800 rounded-[16px] p-5 border border-neutral-100 dark:border-neutral-700"
      >
        <div class="flex items-center gap-3 mb-3">
          <UAvatar :alt="review.user" size="sm" />
          <div>
             <div class="font-bold text-sm">{{ review.user }}</div>
             <div class="flex items-center gap-2 text-xs text-neutral-500">
               <div class="flex text-black dark:text-white"><UIcon v-for="s in review.rating" :key="s" name="i-heroicons-star-solid" class="w-3 h-3" /></div>
               {{ review.date }}
             </div>
          </div>
        </div>
        
        <div class="text-sm mb-2">
          <span class="font-bold text-neutral-900 dark:text-white">Afzalliklari:</span> 
          <span class="text-neutral-600 dark:text-neutral-300 ml-1">{{ review.comment }}</span>
        </div>
         <div class="text-sm">
          <span class="font-bold text-neutral-900 dark:text-white">Kamchiliklari:</span> 
          <span class="text-neutral-600 dark:text-neutral-300 ml-1">{{ review.cons }}</span>
        </div>
      </div>
    </div>
    
    <div class="mt-6">
       <UButton color="gray" variant="soft" class="rounded-full px-6">Show all reviews</UButton>
    </div>
  </div>
</template>
