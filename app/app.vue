<script setup lang="ts">
import { useCommonStore } from '~/stores/common'

const { t } = useI18n()

useHead({
  htmlAttrs: {
    lang: 'en'
  }

})

useSeoMeta({
  title: t('main.title'),
  description: t('main.description'),
  ogTitle: t('main.title'),
  ogDescription: t('main.description')
})
const commonStore = useCommonStore()
const cartStore = useCartStore()
onMounted(() => {
  commonStore.fetchFavorites()
  cartStore.fetchCart()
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
