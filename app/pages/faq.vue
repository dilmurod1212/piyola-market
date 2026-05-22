<script setup lang="ts">
const { t, tm, rt } = useI18n()
const localePath = useLocalePath()

const questions = tm('faq.questions') as Array<{ q: string, a: string }>

const items = questions.map((item, index) => ({
  label: rt(item.q),
  content: rt(item.a),
  defaultOpen: index === 0
}))

const title = computed(() => t('faq.title'))
const description = computed(() => t('seo.faq_description'))
const canonicalUrl = computed(() => `https://piyolamarket.uz${localePath('/faq')}`)
const faqJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  'mainEntity': questions.map(q => ({
    '@type': 'Question',
    'name': rt(q.q),
    'acceptedAnswer': {
      '@type': 'Answer',
      'text': rt(q.a)
    }
  }))
}))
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
  link: [{ rel: 'canonical', href: canonicalUrl.value }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd.value) }]
})
</script>

<template>
  <div class="py-10 md:py-20">
    <UContainer>
      <div class="max-w-3xl mx-auto">
        <h1 class="text-3xl md:text-4xl font-bold mb-10 text-center">
          {{ t("faq.title") }}
        </h1>

        <UAccordion
          :items="items"
          class="space-y-4"
        />
      </div>
    </UContainer>
  </div>
</template>
