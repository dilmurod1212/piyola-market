<script setup lang="ts">
import { useCommonStore } from '~/stores/common'

const { locale } = useI18n()
const commonStore = useCommonStore()

// Fetch favorites on mount (client-side usually, or SSR if cookie present)
// Using useAsyncData to handle SSR if needed but store actions are void.
// Just call it.
await useAsyncData('favorites-list', () => commonStore.fetchFavorites())

useHead({
  title: 'Favorites' // TODO: Localize
})
</script>

<template>
  <UContainer class="py-10">
    <h1 class="text-3xl font-bold dark:text-white mb-8">
      Favorites
    </h1>

    <div
      v-if="commonStore.favorites.length"
      class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-y-8 gap-x-5"
    >
      <ProductCard
        v-for="product in commonStore.favorites"
        :key="product.id"
        :product="product"
      />
    </div>

    <div
      v-else
      class="py-20 text-center"
    >
      <UIcon
        name="i-heroicons-heart"
        class="w-16 h-16 text-neutral-300 mb-4"
      />
      <h2 class="text-xl font-bold dark:text-white mb-2">
        No favorites yet
      </h2>
      <p class="text-neutral-500 mb-6">
        Save items you love to find them easily later.
      </p>
      <UButton
        to="/"
        label="Start Shopping"
        size="lg"
        color="neutral"
        variant="solid"
      />
    </div>
  </UContainer>
</template>
