<script setup lang="ts">
import { CommonService } from '~/services/common.api'

const route = useRoute()
const localePath = useLocalePath()
const { locale, t } = useI18n()
const commonStore = useCommonStore()

const slug = computed(() => route.params.slug as string)

definePageMeta({
  layoutProps: {
    showMobileHeader: false
  }
})

const { data: category } = await useAsyncData(`category-${slug.value}`, () =>
  CommonService.getCategory(slug.value as string, true)
)

if (!commonStore.categories.length) {
  await commonStore.fetchCategories()
}

const subCategories = computed(() => category.value?.children || [])
const breadcrumbs = computed(() => [{ label: t('header.home'), to: localePath('/') }, { label: category.value?.name[locale.value] || 'Category' }])

const categoryName = computed(() => category.value?.name?.[locale.value] || '')
const seoTitle = computed(() => categoryName.value ? t('seo.category_title', { name: categoryName.value }) : t('main.title'))
const seoDescription = computed(() => categoryName.value ? t('seo.category_description', { name: categoryName.value }) : t('main.description'))
const canonicalUrl = computed(() => slug.value ? `https://piyolamarket.uz${localePath(`/category/${slug.value}`)}` : '')
const categoryJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  'itemListElement': breadcrumbs.value.map((b, i) => ({
    '@type': 'ListItem',
    'position': i + 1,
    'name': b.label,
    ...(b.to ? { item: `https://piyolamarket.uz${b.to}` } : {})
  }))
}))
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogUrl: canonicalUrl,
  ogImage: () => category.value?.image || 'https://piyolamarket.uz/android-chrome-512x512.png',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: () => category.value?.image || 'https://piyolamarket.uz/android-chrome-512x512.png'
})
useHead({
  link: computed(() => canonicalUrl.value ? [{ rel: 'canonical', href: canonicalUrl.value }] : []),
  script: computed(() => [{ type: 'application/ld+json', innerHTML: JSON.stringify(categoryJsonLd.value) }])
})
</script>

<template>
  <div class="min-h-[calc(100dvh-71px)] md:min-h-screen flex flex-col bg-white">
    <MobilePageHeader
      :title="category?.name[locale]"
      class="bg-white!"
    />
    <UContainer class="py-6  rounded-t-2xl grow">
      <div class="max-md:hidden">
        <AppBreadcrumbs
          :items="breadcrumbs"
        />
      </div>
      <h1 class="max-md:hidden text-4xl text-primary font-bold dark:text-white my-5">
        {{ category?.name[locale] }}
      </h1>
      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Sidebar -->
        <aside
          v-if="subCategories.length"
          class="w-full lg:w-64 shrink-0 hidden lg:block"
        >
          <div>
            <NuxtLink
              v-for="item in subCategories"
              :key="item.id"
              :to="`/category/${slug}/${item.slug}`"
              class="block text-neutral-600 leading-6 py-3 hover:text-primary-500 hover:underline font-medium transition-all duration-200t"
              :class="{ 'text-primary-500 font-bold': String(item.id) === String(slug) }"
            >
              {{ item.name[locale] }}
            </NuxtLink>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 ">
          <!-- Header -->

          <!-- Grid -->
          <div
            v-if="subCategories.length"
            class=""
          >
            <div class="md:hidden flex flex-col gap-4">
              <MobileSubCategoryCard
                v-for="sub in subCategories"
                :key="`sub-card-${sub.id}`"
                :image="sub.image"
                :name="sub.name[locale]"
                :slug="slug"
                :sub-slug="sub.slug"
              />
            </div>
            <div class="max-md:hidden grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              <NuxtLinkLocale
                v-for="sub in subCategories"
                :key="sub.id"
                :to="`/category/${slug}/${sub.slug}`"
                class="group block bg-white border border-white rounded-xl overflow-hidden"
              >
                <div class=" w-full overflow-hidden relative">
                  <NuxtImg
                    v-if="sub.image"
                    :src="sub.image"
                    class="w-full aspect-square rounded-xl object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div
                    v-else
                    class="w-full h-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center"
                  >
                    <UIcon
                      name="i-heroicons-photo"
                      class="text-neutral-400 w-12 h-12"
                    />
                  </div>
                </div>
                <div class="p-4 text-center">
                  <h3 class="font-medium text-neutral-900 dark:text-white">
                    {{ sub.name[locale] }}
                  </h3>
                </div>
              </NuxtLinkLocale>
            </div>
          </div>

          <div
            v-else
          >
            <AppEmpty />
          </div>
        </main>
      </div>
    </UContainer>
  </div>
</template>
