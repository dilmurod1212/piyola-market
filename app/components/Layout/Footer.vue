<script setup lang="ts">
const store = useCommonStore()

const { locale, t } = useI18n()

const menus = computed(() => {
  return {
    general: [
      { label: 'footer.aboutUs', to: '/about' },
      { label: 'footer.contacts', to: '/contacts' }
    ],
    catalogs: store.categories?.map((category) => {
      return {
        label: category.name[locale.value],
        to: `/category/${category.slug}`
      }
    }),
    services: [
      { label: 'footer.faq', to: '/faq' },
      { label: 'footer.helpSupport', to: '/faq' },
      { label: 'footer.billingCycle', to: '/' },
      { label: 'footer.privacyPolicy', to: '/privacy' }
    ]
  }
})

const socialLinks = [
  { icon: 'i-simple-icons-telegram', to: 'https://t.me/piyola_market' },
  { icon: 'i-simple-icons-instagram', to: 'https://www.instagram.com/piyola_market' },
  { icon: 'i-simple-icons-facebook', to: 'https://www.facebook.com' },
  { icon: 'i-simple-icons-youtube', to: 'https://www.youtube.com' }
]

await useAsyncData('categories', () => store.fetchCategories())
</script>

<template>
  <footer class="relative bg-primary text-white pt-20 pb-10 overflow-hidden">
    <UContainer class="relative z-10">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 class="font-bold text-[24px] mb-6">
            {{ $t('footer.generalTitle') }}
          </h3>
          <ul class="space-y-4">
            <li
              v-for="item in menus.general"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-white hover:underline"
              >
                {{ $t(item.label) }}
              </NuxtLinkLocale>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="font-bold text-[24px] mb-6">
            {{ $t('footer.catalogsTitle') }}
          </h3>
          <ul class="space-y-4">
            <li
              v-for="item in menus.catalogs?.slice(0, 4)"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-white hover:underline transition-all duration-200"
              >
                {{ $t(item.label) }}
              </NuxtLinkLocale>
            </li>
            <li>
              <NuxtLinkLocale
                to="/category"
                class="flex-y-center gap-1 text-white hover:underline group transition-all duration-200"
              >
                <span>{{ t('footer.view_all') }}</span>
                <UIcon
                  class="group-hover:translate-x-2 transition-all duration-200"
                  name="i-heroicons-arrow-right"
                />
              </NuxtLinkLocale>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="font-bold text-[24px] mb-6">
            {{ $t('footer.customerServicesTitle') }}
          </h3>
          <ul class="space-y-4">
            <li
              v-for="item in menus.services"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-white hover:underline"
              >
                {{ $t(item.label) }}
              </NuxtLinkLocale>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="font-bold text-[24px] mb-6">
            {{ $t('footer.socialMediaTitle') }}
          </h3>

          <div class="flex gap-3 mb-8">
            <a
              v-for="social in socialLinks"
              :key="social.icon"
              :href="social.to"
              target="_blank"
            >
              <AppSocialButton
                rounded
                class="rounded-full! h-10 w-10 flex-center"
              >
                <UIcon
                  :name="social.icon"
                  class="w-5 h-5 text-white"
                />
              </AppSocialButton>
            </a>
          </div>

          <div class="font-bold text-[20px] md:text-[24px]">
            {{ $t('footer.phone') }}
          </div>
        </div>
      </div>
    </UContainer>
  </footer>
</template>
