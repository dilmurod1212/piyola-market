<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { MobileDrawerAuth, ProfileAvatarModal } from '#components'

const { t } = useI18n()

const commonStore = useCommonStore()
const overlay = useOverlay()
const localePath = useLocalePath()
const authStore = useAuthStore()

const { avatars } = storeToRefs(commonStore)
const user = computed(() => authStore.user)

const openAvatarModal = () => {
  overlay.create(ProfileAvatarModal).open()
}
const openAuthDrawer = () => {
  overlay.create(MobileDrawerAuth).open()
}
</script>

<template>
  <UContainer class="bg-white rounded-2xl py-4 flex flex-col ">
    <UUser
      class="mx-auto "
      :name="authStore.user?.name || t('profile.user')"
      orientation="vertical"
      size="3xl"
      :ui="{ name: 'text-xl font-bold' }"
    >
      <template #avatar>
        <UAvatar
          icon="i-lucide-user"
          :ui="{ root: 'bg-transparent', icon: 'w-8' }"
          :style="{ background: user?.avatar_bg_color ?? '#F6F6F9' }"
          class="group mx-auto relative w-16 h-16"
        >
          <div
            class="opacity-0 z-20 cursor-pointer absolute inset-0 rounded-full bg-primary/40 backdrop-blur-[2px] group-hover:opacity-100 transition-opacity flex justify-center items-center"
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
            class="icon-profile text-gray text-3xl"
          />
        </UAvatar>
      </template>
    </UUser>
    <div class="flex flex-col items-center">
      <!-- User Icon -->

      <!-- Description -->
      <p class="text-sm md:text-base text-gray-500 text-center max-w-sm leading-relaxed px-4">
        {{ t('profile.login_description') }}
      </p>

      <!-- Login Button -->
      <div class="flex gap-3 mt-3 w-full">
        <AppButton
          :label="t('profile.login_to_account')"
          block
          @click="openAuthDrawer"
        />
      </div>
    </div>
  </UContainer>
</template>
