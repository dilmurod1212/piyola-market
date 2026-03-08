<script setup lang="ts">
import type { Product } from '~/types/product.types'

defineProps<{
  product: Product
}>()

const commonStore = useCommonStore()
const emit = defineEmits<{
  (e: 'open-specs'): void
}>()

const { locale } = useI18n()

onMounted(() => {
  commonStore.fetchBanners()
})
</script>

<template>
  <div
    v-if="commonStore.separateBanners"
    class="relative"
  >
    <h2 class="text-2xl font-semibold mb-4">
      {{ $t('product.about_product') }}
    </h2>

    <div class="relative max-h-60 w-full rounded-[24px] bg-muted p-6 pb-16 overflow-hidden group">
      <p>{{ product.short_description[locale] }}</p>

      <!--      <NuxtImg -->
      <!--        :src="commonStore.separateBanners.image" -->
      <!--        class="max-h-[253px] w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" -->
      <!--        alt="Product details banner" -->
      <!--      /> -->

      <!-- Gradient overlay -->
      <div class="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-white to-transparent pointer-events-none" />

      <!-- Overlay button -->
      <div class="absolute inset-x-0 bottom-0 flex items-end justify-center pb-3">
        <button
          name="see_more button"
          aria-label="see_more button"
          class="bg-white text-neutral-900 px-8 py-3 rounded-full font-medium text-sm shadow-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          @click="emit('open-specs')"
        >
          {{ $t('product.see_more') }}
        </button>
      </div>
    </div>
  </div>
</template>
