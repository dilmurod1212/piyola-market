<script setup lang="ts">
const menus = {
  general: [
    { label: 'About Us', to: '/about' },
    { label: 'Contacts', to: '/contacts' }
  ],
  catalogs: [
    { label: 'Kids Fashion', to: '/products?category=kids' },
    { label: 'Women Fashion', to: '/products?category=women' },
    { label: 'Men Fashion', to: '/products?category=men' },
    { label: 'Parfumes', to: '/products?category=parfumes' },
    { label: 'Shoes', to: '/products?category=shoes' },
    { label: 'Bags', to: '/products?category=bags' }
  ],
  services: [
    { label: 'FAQ', to: '/faq' },
    { label: 'Help&Support', to: '/help' },
    { label: 'Billing Cycle', to: '/billing' },
    { label: 'Privacy Policy', to: '/privacy' }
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
    <!-- Background Text -->
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      <span class="font-bold text-[30vw] leading-none text-white/2 select-none tracking-tighter">
        tima
      </span>
    </div>

    <UContainer class="relative z-10">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <!-- General -->
        <div>
          <h3 class="font-bold text-[24px] leading-[120%] mb-6">
            General
          </h3>
          <ul class="space-y-4">
            <li
              v-for="item in menus.general"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-[16px] leading-[24px] text-neutral-400 hover:text-white transition-colors"
              >
                {{ item.label }}
              </NuxtLinkLocale>
            </li>
          </ul>
        </div>

        <!-- Catalogs -->
        <div>
          <h3 class="font-bold text-[24px] leading-[120%] mb-6">
            Catalogs
          </h3>
          <ul class="space-y-4">
            <li
              v-for="item in menus.catalogs"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-[16px] leading-[24px] text-neutral-400 hover:text-white transition-colors"
              >
                {{ item.label }}
              </NuxtLinkLocale>
            </li>
          </ul>
        </div>

        <!-- Customer Services -->
        <div>
          <h3 class="font-bold text-[24px] leading-[120%] mb-6">
            Customer Services
          </h3>
          <ul class="space-y-4">
            <li
              v-for="item in menus.services"
              :key="item.label"
            >
              <NuxtLinkLocale
                :to="item.to"
                class="text-[16px] leading-[24px] text-neutral-400 hover:text-white transition-colors"
              >
                {{ item.label }}
              </NuxtLinkLocale>
            </li>
          </ul>
        </div>

        <!-- Social Media -->
        <div>
          <h3 class="font-bold text-[24px] leading-[120%] mb-6">
            Social Media
          </h3>
          <div class="flex flex-wrap gap-3 mb-8">
            <NuxtLink
              v-for="social in socialLinks"
              :key="social.icon"
              :to="social.to"
              target="_blank"
              class="w-8 h-8 rounded-full cursor-pointer bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <UIcon
                :name="social.icon"
                class="w-5 h-5 text-white"
              />
            </NuxtLink>
          </div>

          <div class="font-bold text-[20px] md:text-[24px]">
            +998 93 908 70 85
          </div>
        </div>
      </div>
    </UContainer>
  </footer>
</template>
