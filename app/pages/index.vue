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
      <UContainer>
        <HomeHeroCarousel
          class="p-0 pt-4 pb-0 px-0 rounded-b-2xl"
        />
      </UContainer>
      <MobileCategories />
      <MobileProductAll />
    </template>
    <template v-else>
      <UContainer>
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
