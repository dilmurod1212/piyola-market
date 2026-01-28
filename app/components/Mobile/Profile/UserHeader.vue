<script setup lang="ts">
const authStore = useAuthStore()
const commonStore = useCommonStore()
const { t } = useI18n()
const { user } = storeToRefs(authStore)
const { avatars } = storeToRefs(commonStore)
</script>

<template>
  <UContainer class="bg-white rounded-b-2xl py-3 ">
    <UUser
      class=""
      :name="authStore.user?.name || t('profile.user')"
      :description="formatPhone(user?.phone || '')"
      size="2xl"
      :ui="{ name: 'font-semibold', description: 'text-sm text-gray' }"
    >
      <template #avatar>
        <UAvatar
          icon="i-lucide-user"
          size="3xl"
          :ui="{ root: 'bg-transparent' }"
          :style="{ background: user?.avatar_bg_color ?? '#F6F6F9' }"
          class="group relative"
        >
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
  </UContainer>
</template>
