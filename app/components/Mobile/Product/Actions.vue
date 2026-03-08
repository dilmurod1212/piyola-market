<script setup lang="ts">
import type { Product } from '~/types/product.types'
import { useI18n } from 'vue-i18n'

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
      title: props.product.name[locale.value],
      url: window.location.href
    })
  }
  emit('share')
}
</script>

<template>
  <div
    v-if="product"
    class="absolute top-4 right-4 "
  >
    <AppGlassCard
      glass
      size="xs"
      class="flex items-center gap-2 bg-white py-1.5!"
      rounded
    >
      <LazyAppFavoriteButton
        hydrate-on-visible
        :product="product"
      />
      <button
        name="share button"
        aria-label="share button"
        class="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95"
        @click="handleShare"
      >
        <UIcon
          name="i-heroicons-share"
          class="w-5 h-5"
        />
      </button>
    </AppGlassCard>
  </div>
</template>
