<script setup lang="ts">
const { locale, t } = useI18n()
const localePath = useLocalePath()

const commonStore = useCommonStore()

const seoTitle = computed(() => `${t('header.categories')} — Piyola Market`)
const seoDescription = computed(() => t('main.description'))
const canonicalUrl = computed(() => `https://piyolamarket.uz${localePath('/category')}`)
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
useHead({
  link: [{ rel: 'canonical', href: canonicalUrl.value }]
})

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <div class="md:min-h-dvh rounded-t-2xl md:mt-2 bg-secondary-300 max-md:py-4">
    <UContainer class="md:p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 gap-y-3 md:gap-4 lg:gap-6 size-full">
      <template v-if="commonStore.categoriesLoading">
        <div
          v-for="item in 9"
          :key="`category-skeleton-${item}`"
        >
          <USkeleton
            class="rounded-xl w-full aspect-square"
          />
          <USkeleton
            class="rounded-xl h-4 w-3/4 mx-auto mt-1"
          />
        </div>
      </template>
      <template v-else>
        <MobileCategoryCard
          v-for="category in commonStore.categories"
          :key="category.id"
          :name="category.name[locale]"
          :image="category.image"
          :slug="category.slug"
        />
      </template>
    </UContainer>
  </div>
</template>
