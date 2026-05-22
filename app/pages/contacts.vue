<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const socialLinks = [
  {
    icon: 'i-simple-icons-telegram',
    to: 'https://t.me/piyola_market',
    label: 'Telegram'
  },
  {
    icon: 'i-simple-icons-instagram',
    to: 'https://www.instagram.com/piyola_market/',
    label: 'Instagram'
  },
  {
    icon: 'i-simple-icons-facebook',
    to: 'https://www.facebook.com',
    label: 'Facebook'
  }
]

const title = computed(() => t('contacts.title'))
const description = computed(() => t('seo.contacts_description'))
const canonicalUrl = computed(() => `https://piyolamarket.uz${localePath('/contacts')}`)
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
      <div class="max-w-4xl mx-auto">
        <h1 class="text-3xl md:text-4xl font-bold mb-10">
          {{ t("contacts.title") }}
        </h1>

        <div class="grid md:grid-cols-2 gap-12">
          <!-- Contact Info -->
          <div class="space-y-8">
            <div>
              <h2
                class="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-2"
              >
                {{ t("contacts.address_label") }}
              </h2>
              <p class="text-lg text-neutral-800">
                {{ t("contacts.address_value") }}
              </p>
            </div>

            <div>
              <h2
                class="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-2"
              >
                {{ t("contacts.phone_label") }}
              </h2>
              <p class="text-lg text-neutral-800">
                +998 33 656 00 60
              </p>
            </div>

            <div>
              <h2
                class="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-2"
              >
                {{ t("contacts.social_label") }}
              </h2>
              <div class="flex gap-4">
                <NuxtLink
                  v-for="social in socialLinks"
                  :key="social.icon"
                  :to="social.to"
                  target="_blank"
                  class="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-200 transition-colors"
                >
                  <UIcon
                    :name="social.icon"
                    class="w-5 h-5"
                  />
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
