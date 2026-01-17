<script setup lang="ts">
const { t } = useI18n()

useHead({
  htmlAttrs: {
    lang: 'en'
  },
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
  ]
})

const title = 'Tima Kids - Bolalar uchun zamonaviy kiyimlar'
const description = 'Tima Kids - bolalar va o\'smirlar uchun yuqori sifatli, zamonaviy va qulay kiyimlar do\'koni. O\'zbekiston bo\'ylab yetkazib berish xizmati mavjud.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description
})

import { useCommonStore } from '~/stores/common'
const commonStore = useCommonStore()
useAsyncData('favorites-init', () => commonStore.fetchFavorites())
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
