<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const title = computed(() => t('about.title'))
const description = computed(() => t('seo.about_description'))
const canonicalUrl = computed(() => `https://piyolamarket.uz${localePath('/about')}`)
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: canonicalUrl,
  ogImage: 'https://piyolamarket.uz/android-chrome-512x512.png',
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description
})
useHead({
  link: [{ rel: 'canonical', href: canonicalUrl.value }]
})
</script>

<template>
  <div class="py-10 md:py-20">
    <UContainer>
      <div class="max-w-3xl mx-auto">
        <h1 class="text-3xl md:text-4xl font-bold mb-8">
          {{ title }}
        </h1>

        <div class="prose prose-neutral max-w-none space-y-12">
          <section>
            <p class="text-lg text-neutral-600 leading-relaxed">
              {{ description }}
            </p>
          </section>

          <section>
            <h2 class="text-2xl font-bold mb-4">
              {{ t("about.mission.title") }}
            </h2>
            <p class="text-neutral-600 leading-relaxed">
              {{ t("about.mission.content") }}
            </p>
          </section>

          <section>
            <h2 class="text-2xl font-bold mb-4">
              {{ t("about.story.title") }}
            </h2>
            <p class="text-neutral-600 leading-relaxed">
              {{ t("about.story.content") }}
            </p>
          </section>
        </div>
      </div>
    </UContainer>
  </div>
</template>
