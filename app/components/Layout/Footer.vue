<script setup lang="ts">
const menus = {
  general: [
    { label: 'footer.aboutUs', to: '/about' },
    { label: 'footer.contacts', to: '/contacts' }
  ],
  catalogs: [
    { label: 'footer.kidsFashion', to: '/products?category=kids' },
    { label: 'footer.womenFashion', to: '/products?category=women' },
    { label: 'footer.menFashion', to: '/products?category=men' },
    { label: 'footer.parfumes', to: '/products?category=parfumes' },
    { label: 'footer.shoes', to: '/products?category=shoes' },
    { label: 'footer.bags', to: '/products?category=bags' }
  ],
  services: [
    { label: 'footer.faq', to: '/faq' },
    { label: 'footer.helpSupport', to: '/help' },
    { label: 'footer.billingCycle', to: '/billing' },
    { label: 'footer.privacyPolicy', to: '/privacy' }
  ]
}

const socialLinks = [
  { icon: 'i-simple-icons-telegram', to: 'https://t.me/timauzbekistan' },
  { icon: 'i-simple-icons-instagram', to: 'https://www.instagram.com/tima.uzbekistan/' },
  { icon: 'i-simple-icons-facebook', to: 'https://www.facebook.com/profile.php?id=61584023399080' },
  { icon: 'i-simple-icons-youtube', to: 'https://www.youtube.com/@TimaUzbekistan' },
  { icon: 'i-simple-icons-linkedin', to: 'https://www.linkedin.com/company/timatim/' }
]
</script>

<template>
  <footer class="relative bg-[#010101] text-white pt-20 pb-10 overflow-hidden">
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
      <span class="font-bold text-[30vw] text-white/2 select-none">tima</span>
    </div>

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
                class="text-neutral-400 hover:text-white"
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
              v-for="item in menus.catalogs"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-neutral-400 hover:text-white"
              >
                {{ $t(item.label) }}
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
                class="text-neutral-400 hover:text-white"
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
            <NuxtLink
              v-for="social in socialLinks"
              :key="social.icon"
              :to="social.to"
              target="_blank"
              class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
            >
              <UIcon
                :name="social.icon"
                class="w-5 h-5 text-white"
              />
            </NuxtLink>
          </div>

          <div class="font-bold text-[20px] md:text-[24px]">
            {{ $t('footer.phone') }}
          </div>
        </div>
      </div>
    </UContainer>
  </footer>
</template>
