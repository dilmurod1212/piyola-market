<script setup lang="ts">
import {
  ProfileIconComment,
  ProfileIconOrder,
  ProfileIconProfileCard,
  ProfileIconLogout,
  ProfileAvatarModal
} from '#components'

import { useAuthStore } from '~/stores/auth'

const { t } = useI18n()
const authStore = useAuthStore()
const overlay = useOverlay()

const isLogoutModalOpen = ref(false)

const navigations = ref([
  {
    label: t('profile.my_orders'),
    icon: ProfileIconOrder,
    to: '/profile/orders'
  },
  {
    label: t('profile.comments'),
    icon: ProfileIconComment,
    to: '/profile/comments'
  },
  {
    label: t('profile.my_info'),
    icon: ProfileIconProfileCard,
    to: '/profile/info'
  },
  {
    label: t('profile.logout'),
    icon: ProfileIconLogout,
    onSelect: () => { isLogoutModalOpen.value = true }
  }
])

const handleLogout = () => {
  authStore.logout()
  isLogoutModalOpen.value = false
  navigateTo('/')
}

const openAvatarModal = () => {
  overlay.create(ProfileAvatarModal).open()
}
</script>

<template>
  <div class="p-4 md:p-6 h-fit rounded-3xl bg-secondary-50 w-100 lg:shrink-0 sticky top-20">
    <UUser
      class="mb-4"
      :name="authStore.user?.name || t('profile.user')"
      size="xl"
      :ui="{ name: 'text-xl font-bold' }"
    >
      <template #avatar>
        <UAvatar
          icon="i-lucide-user"
          size="xl"
          class="group relative"
        >
          <div
            class="opacity-0 z-20 cursor-pointer absolute inset-0 rounded-full bg-black/40 backdrop-blur-[2px] group-hover:opacity-100 transition-opacity flex justify-center items-center"
            @click="openAvatarModal"
          >
            <IconCameraStroke class="text-white" />
          </div>
          <NuxtImg
            v-if="authStore.user.avatar_icon"
            :src="authStore.user.avatar_icon"
          />
          <UIcon
            v-else
            name="i-lucide-user"
          />
        </UAvatar>
      </template>
    </UUser>
    <UNavigationMenu
      :items="navigations"
      orientation="vertical"
      :ui="{
        link: 'text-base px-4 py-3 gap-4 rounded-xl overflow-hidden'
      }"
    />
    <UModal
      v-model:open="isLogoutModalOpen"
      :close="false"
      class="rounded-3xl max-w-[410px]"
    >
      <template #body>
        <div class="">
          <h3 class="text-2xl font-semibold mb-5">
            {{ t('profile.logout_confirm') }}
          </h3>
          <div class="flex justify-end gap-3 w-full">
            <UButton
              color="neutral"
              variant="ghost"
              size="xl"
              class="rounded-2xl h-14 flex justify-center flex-1 bg-secondary-300 font-bold"
              @click="isLogoutModalOpen = false"
            >
              {{ $t('profile.logout_no') }}
            </UButton>
            <UButton
              color="neutral"
              variant="solid"
              size="xl"
              class="rounded-2xl h-14 flex-1 font-bold flex justify-center"
              @click="handleLogout"
            >
              {{ $t('profile.logout_yes') }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
