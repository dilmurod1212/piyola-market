<script setup lang="ts">
import { useCommonStore } from '~/stores/common'

const { locale, t } = useI18n()

useHead({
  htmlAttrs: {
    lang: locale
  }
})
const title = computed(() => t('main.title'))
const description = computed(() => t('main.description'))
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description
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
