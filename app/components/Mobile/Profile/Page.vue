<script setup lang="ts">
import {
  AppLogoutModal,
  IconAbout,
  IconDelivery, IconGlobe,
  IconInstallment, IconMicrophone,
  MobileDrawerContact,
  MobileDrawerLanguageSwitcher,
  ProfileIconComment,
  ProfileIconOrder,
  ProfileIconProfileCard
} from '#components'

const localePath = useLocalePath()
const authStore = useAuthStore()
const overlay = useOverlay()
const { locale, t } = useI18n()
const { user } = storeToRefs(authStore)

const locales = {
  uz: 'O’zbekcha',
  ru: 'Русский',
  en: 'English'
}

const userItems = ref([
  {
    label: t('profile.my_orders'),
    icon: shallowRef(ProfileIconOrder),
    to: localePath('/profile/orders')
  },
  {
    label: t('profile.comments'),
    icon: shallowRef(ProfileIconComment),
    to: localePath('/profile/comments')
  },
  {
    label: t('header.favorites'),
    icon: 'i-heroicons-heart-solid',
    to: localePath('/favorites')
  },
  {
    label: t('profile.my_info'),
    icon: shallowRef(ProfileIconProfileCard),
    to: localePath('/profile/info')
  }
])

const menuItems = ref([
  {
    label: t('profile.installment_info'),
    icon: shallowRef(IconInstallment)
  },
  {
    label: t('profile.delivery_info'),
    icon: shallowRef(IconDelivery)
  },
  {
    label: t('profile.about_us'),
    icon: shallowRef(IconAbout)
  }
])

const options = ref([
  {
    label: t('profile.app_language'),
    extra: locales[locale.value],
    icon: shallowRef(IconGlobe),
    click: () => {
      overlay.create(MobileDrawerLanguageSwitcher).open()
    }
  },
  {
    label: t('profile.contact_us'),
    icon: shallowRef(IconMicrophone),
    click: () => {
      overlay.create(MobileDrawerContact).open()
    }
  }

])

const openLogOutModal = () => {
  overlay.create(AppLogoutModal).open()
}
</script>

<template>
  <div
    class="w-full"
  >
    <UContainer class="py-3">
      <!-- Header -->
      <MobileProfileHeader
        v-if="!user"
        class="rounded-[20px]!"
      />

      <!-- Authenticated User Header -->
      <MobileProfileUserHeader
        v-else
        class="rounded-[20px]!"
      />
    </UContainer>

    <!-- Menu Items -->
    <MobileOrderActive
      v-if="user"
      class="mb-2"
    />
    <UContainer class="space-y-2">
      <UContainer
        v-if="user"
        class="py-1 sm:py-2 bg-white rounded-[20px]"
      >
        <MobileProfileMenuItem
          v-for="item in userItems"
          :key="`menu-items-${item.label}`"
          :item="item"
        />
      </UContainer>
      <UContainer class="py-1 sm:py-2 bg-white rounded-[20px] ">
        <MobileProfileMenuItem
          v-for="item in menuItems"
          :key="`menu-items-${item.label}`"
          :item="item"
        />
      </UContainer>
      <UContainer class="py-1 sm:py-2 bg-white rounded-[20px] ">
        <MobileProfileMenuItem
          v-for="item in options"
          :key="`menu-items-${item.label}`"
          :item="item"
        />
      </UContainer>
      <UContainer v-if="user">
        <UButton
          variant="ghost"
          block
          size="lg"
          class="rounded-xl"
          :label="t('profile.logout')"
          :ui="{ leadingIcon: 'text-gray' }"
          icon="i-heroicons-arrow-left-start-on-rectangle"
          @click="openLogOutModal"
        />
      </UContainer>
    </UContainer>
  </div>
</template>
