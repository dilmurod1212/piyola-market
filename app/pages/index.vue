<script setup lang="ts">
const commonStore = useCommonStore()
const { locale } = useI18n()
const { isMobile } = useDevice()
useAsyncData('banners', () => Promise.all([
  commonStore.fetchBanners(),
  commonStore.fetchCategories()
]))
</script>

<template>
  <div class="bg-white">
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
