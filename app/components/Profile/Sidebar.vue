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
const localePath = useLocalePath()
const authStore = useAuthStore()
const commonStore = useCommonStore()
const overlay = useOverlay()
const { avatars } = storeToRefs(commonStore)

const isLogoutModalOpen = ref(false)
const user = computed(() => authStore.user)

const navigations = ref([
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
    label: t('profile.my_info'),
    icon: shallowRef(ProfileIconProfileCard),
    to: localePath('/profile/info')
  },
  {
    label: t('profile.logout'),
    icon: shallowRef(ProfileIconLogout),
    onSelect: () => { isLogoutModalOpen.value = true }
  }
])

const handleLogout = () => {
  authStore.logout()
  isLogoutModalOpen.value = false
  navigateTo(localePath('/'))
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
          :ui="{ root: 'bg-transparent' }"
          :style="{ background: user?.avatar_bg_color }"
          class="group relative"
        >
          <div
            class="opacity-0 z-20 cursor-pointer absolute inset-0 rounded-full bg-black/40 backdrop-blur-[2px] group-hover:opacity-100 transition-opacity flex justify-center items-center"
            @click="openAvatarModal"
          >
            <IconCameraStroke class="text-white" />
          </div>
          <NuxtImg
            v-if="user?.avatar_icon && Object.hasOwn(avatars, user.avatar_icon)"
            :src="avatars[user.avatar_icon]"
            class="rounded-full"
          />
          <NuxtImg
            v-else-if="user?.avatar"
            :src="user.avatar"
            class="rounded-full size-full object-cover"
          />
          <i
            v-else
            class="icon-profile text-gray"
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
