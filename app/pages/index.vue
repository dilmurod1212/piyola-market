<script setup lang="ts">
const commonStore = useCommonStore()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const { isMobile } = useDevice()
useAsyncData('banners', () => Promise.all([
  commonStore.fetchBanners(),
  commonStore.fetchCategories()
]))

const seoTitle = computed(() => t('seo.home_title'))
const seoDescription = computed(() => t('seo.home_description'))
const canonicalUrl = computed(() => `https://piyolamarket.uz${localePath('/')}`)
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogUrl: canonicalUrl,
  ogImage: 'https://piyolamarket.uz/android-chrome-512x512.png',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription
})
const homeJsonLd = computed(() => [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'Piyola Market',
    'url': 'https://piyolamarket.uz',
    'logo': 'https://piyolamarket.uz/logo/logo.png'
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'Piyola Market',
    'url': 'https://piyolamarket.uz',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://piyolamarket.uz/products?q={search_term_string}',
      'query-input': 'required name=search_term_string'
    }
  }
])
useHead({
  link: [{ rel: 'canonical', href: canonicalUrl.value }],
  script: computed(() => homeJsonLd.value.map(jsonLd => ({
    type: 'application/ld+json',
    innerHTML: JSON.stringify(jsonLd)
  })))
})
</script>

<template>
  <div class="bg-white">
    <h1 class="sr-only">
      {{ seoTitle }}
    </h1>
    <template v-if="isMobile">
      <HomeHeroCarousel
        class="pt-0! pb-2 px-0! rounded-b-2xl"
      />
      <MobileCategories />
      <MobileProductAll />
    </template>
    <template v-else>
      <UContainer
        class="max-md:p-0!"
        :ui="{ base: 'max-md:px-0' }"
      >
        <HomeHeroCarousel />
      </UContainer>
      <SectionsCategories />

      <template
        v-for="(category, index) in commonStore.categories"
        :key="'section__' + index"
      >
        <LazySectionsProducts
          hydrate-on-visible
          :title="category.name[locale]"
          :category-id="category.id"
          :slug="category.slug"
        />

        <LazySectionsBanner
          v-if="index === 1 && commonStore.separateBanners?.image"
          :image="commonStore.separateBanners?.image"
          :link="commonStore.separateBanners?.url"
        />
      </template>
    </template>
  </div>
</template>
