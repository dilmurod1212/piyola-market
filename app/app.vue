<script setup lang="ts">
import { useCommonStore } from '~/stores/common'

const { locale, t } = useI18n()

useHead({
  htmlAttrs: {
    lang: locale
  },
  meta: [
    { name: 'theme-color', content: '#fff' }
  ]
})
const title = computed(() => t('main.title'))
const description = computed(() => t('main.description'))
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogSiteName: 'Piyola Market',
  ogImage: 'https://piyolamarket.uz/android-chrome-512x512.png',
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: 'https://piyolamarket.uz/android-chrome-512x512.png'
})
const commonStore = useCommonStore()
const cartStore = useCartStore()
onMounted(() => {
  commonStore.fetchFavorites()
  cartStore.fetchCart()
})
</script>

<template>
  <noscript>
    <iframe
    :src="`https://www.googletagmanager.com/ns.html?id=GTM-T27NKZ27`"
    height="0"
    width="0"
    style="display:none;visibility:hidden"
    />
  </noscript>
  <UApp>
    <NuxtLoadingIndicator />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
