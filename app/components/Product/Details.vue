<script setup lang="ts">
import type { Product } from '~/types/product.types'

const props = defineProps<{
  product: Product
}>()

const { locale } = useI18n()
const expanded = ref(false)
</script>

<template>
  <div class="relative">
    <h2 class="text-2xl text-primary-500 font-semibold mb-4">
      O Tovare
    </h2>

    <div
      class="prose dark:prose-invert max-w-none text-neutral-600 dark:text-neutral-300 relative overflow-hidden transition-all duration-300"
      :class="expanded ? 'max-h-full' : 'max-h-[150px]'"
    >
      <!-- HTML content usually -->
      <div v-html="(props.product.description as any)[locale]" />

      <!-- Fade Mask -->
      <div
        v-if="!expanded"
        class="absolute bottom-0 left-0 right-0 h-20 bg-linear-to-t from-white dark:from-neutral-900 to-transparent"
      />
    </div>

    <button
      class="mt-4 flex items-center gap-2 text-sm font-medium text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 px-4 py-2 rounded-full hover:bg-neutral-200 transition-colors"
      @click="expanded = !expanded"
    >
      {{ expanded ? 'Show less' : 'Show all' }}
      <UIcon :name="expanded ? 'i-heroicons-chevron-up' : 'i-heroicons-chevron-down'" />
    </button>
  </div>
</template>
