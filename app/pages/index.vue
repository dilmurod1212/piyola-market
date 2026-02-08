<script setup lang="ts">
const commonStore = useCommonStore()
const { locale } = useI18n()

useAsyncData('banners', () => Promise.all([
  commonStore.fetchBanners(),
  commonStore.fetchCategories()
]))
</script>

<template>
  <div class="max-lg:bg-gray-50">
    <div>
      <MobileHero class="lg:hidden" />
      <SectionsHero class="max-lg:hidden" />
    </div>

    <div>
      <SectionsCategories class="max-lg:hidden" />
      <MobileCategories class="lg:hidden" />
    </div>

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
  </div>
</template>
