<script setup lang="ts">
import {
  ProfileIconComment,
  ProfileIconOrder,
  ProfileIconProfileCard,
  ProfileIconLogout,
  ProfileAvatarModal
} from '#components'

import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const overlay = useOverlay()

const isLogoutModalOpen = ref(false)

const navigations = ref([
  {
    label: 'Buyurtmalarim',
    icon: ProfileIconOrder,
    to: '/profile/orders'
  },
  {
    label: 'Sharhlarim',
    icon: ProfileIconComment,
    to: '/profile/comments'
  },
  {
    label: 'Ma’lumotlarim',
    icon: ProfileIconProfileCard,
    to: '/profile/info'
  },
  {
    label: 'Hisobdan chiqish',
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
      :name="authStore.user?.name || 'Foydalanuvchi'"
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
          <UIcon name="i-lucide-user" />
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
            Rostdan ham tizimdan chiqishni xohlaysizmi?
          </h3>
          <div class="flex justify-end gap-3 w-full">
            <UButton
              color="neutral"
              variant="ghost"
              size="xl"
              class="rounded-2xl h-14 flex justify-center flex-1 bg-secondary-300 font-bold"
              @click="isLogoutModalOpen = false"
            >
              Yo’q, qoldirilsin
            </UButton>
            <UButton
              color="neutral"
              variant="solid"
              size="xl"
              class="rounded-2xl h-14 flex-1 font-bold flex justify-center"
              @click="handleLogout"
            >
              Ha, chiqish
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
