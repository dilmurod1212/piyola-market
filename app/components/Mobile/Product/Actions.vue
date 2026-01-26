<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { useI18n } from 'vue-i18n'

const commonStore = useCommonStore()

const props = defineProps<{
  product: Product | null
}>()

const { locale } = useI18n()

const emit = defineEmits<{
  (e: 'favorite'): void
  (e: 'share'): void
}>()

const handleShare = async () => {
  if (navigator.share) {
    await navigator.share({
      title: (props.product.name as any)[locale.value],
      url: window.location.href
    })
  }
  emit('share')
}
</script>

<template>
  <div
    v-if="product"
    class="absolute top-4 right-4 flex items-center gap-2 bg-white rounded-full px-2 py-1"
  >
    <button
      class="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95"
      @click="commonStore.toggleFavorite(product)"
    >
      <UIcon
        :name="commonStore.favoriteIds.has(product.id) ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
        class="w-5 h-5 transition-colors duration-300"
        :class="{ 'text-red-500': commonStore.favoriteIds.has(product.id) }"
      />
    </button>
    <button
      class="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95"
      @click="handleShare"
    >
      <UIcon
        name="i-heroicons-share"
        class="w-5 h-5"
      />
    </button>
  </div>
</template>
