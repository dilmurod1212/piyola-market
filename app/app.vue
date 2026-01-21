<script setup lang="ts">
import { useCommonStore } from '~/stores/common'

const { t } = useI18n()

useHead({
  htmlAttrs: {
    lang: 'en'
  },
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
  ]
})

useSeoMeta({
  title: t('main.title'),
  description: t('main.description'),
  ogTitle: t('main.title'),
  ogDescription: t('main.description')
})
const commonStore = useCommonStore()
onMounted(() => {
  commonStore.fetchFavorites()
})
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
