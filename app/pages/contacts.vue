<script setup lang="ts">
const { t } = useI18n()

const socialLinks = [
  {
    icon: 'i-simple-icons-telegram',
    to: 'https://t.me/timauzbekistan',
    label: 'Telegram'
  },
  {
    icon: 'i-simple-icons-instagram',
    to: 'https://www.instagram.com/tima.uzbekistan/',
    label: 'Instagram'
  },
  {
    icon: 'i-simple-icons-facebook',
    to: 'https://www.facebook.com/profile.php?id=61584023399080',
    label: 'Facebook'
  }
]

useHead({
  title: t('contacts.title')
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
                +998 93 908 70 85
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
