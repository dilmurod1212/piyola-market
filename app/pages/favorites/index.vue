<script setup lang="ts">
import { useCommonStore } from '~/stores/common'

const { t } = useI18n()
const commonStore = useCommonStore()
const localePath = useLocalePath()

await useAsyncData('favorites-list', () => commonStore.fetchFavorites())

useHead({
  title: t('favorites.title') // TODO: Localize
})
</script>

<template>
  <UContainer class="py-10">
    <h1 class="text-3xl font-bold dark:text-white mb-8">
      {{ $t('favorites.title') }}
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
        {{ $t('favorites.no_favorites') }}
      </h2>
      <p class="text-neutral-500 mb-6">
        {{ $t('favorites.no_favorites_desc') }}
      </p>
      <UButton
        :to="localePath('/')"
        color="neutral"
        variant="solid"
        class=" text-white px-8 h-12 rounded-xl"
      >
        {{ $t('favorites.start_shopping') }}
      </UButton>
    </div>
  </UContainer>
</template>
