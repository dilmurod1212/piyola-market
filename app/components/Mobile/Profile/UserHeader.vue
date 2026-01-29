<script setup lang="ts">
import { computed } from '#imports'
import { MobileDrawerAvatar, ProfileAvatarModal } from '#components'

const authStore = useAuthStore()
const commonStore = useCommonStore()
const { t } = useI18n()
const { user } = storeToRefs(authStore)
const { avatars } = storeToRefs(commonStore)

const overlay = useOverlay()

const props = withDefaults(defineProps<{
  orientation?: 'horizontal' | 'vertical'
}>(), {
  orientation: 'horizontal'
})
const isVertical = computed(() => props.orientation === 'vertical')

const openAvatarModal = () => {
  overlay.create(MobileDrawerAvatar).open()
}
</script>

<template>
  <UContainer
    v-bind="$attrs"
    class="bg-white rounded-b-2xl py-3"
  >
    <UUser
      class=""
      :name="authStore.user?.name || t('profile.user')"
      :description="formatPhone(user?.phone || '')"
      :orientation="orientation"
      size="2xl"
      :ui="{
        name: `font-semibold ${isVertical ? 'text-xl' : ''}`,
        description: `text-sm text-gray ${isVertical ? 'text-center' : ''}`,
        root: isVertical ? 'items-center' :''
      }"
    >
      <template #avatar>
        <UAvatar
          icon="i-lucide-user"
          size="3xl"
          :ui="{ root: 'bg-transparent' }"
          :style="{ background: user?.avatar_bg_color ?? '#F6F6F9' }"
          class="group relative"
          :class="{ 'w-16 h-16': isVertical }"
        >
          <div
            v-if="isVertical"
            class="absolute bottom-0 right-0 border border-white w-6 h-6 rounded-full bg-gray z-20 flex justify-center items-center cursor-pointer"
            @click="openAvatarModal"
          >
            <span class="text-sm text-white">
              <IconCamera />
            </span>
          </div>
          <NuxtImg
            v-if="user?.avatar_icon && Object.hasOwn(avatars, user.avatar_icon)"
            :src="avatars[user.avatar_icon]"
            class=" max-w-[70%]"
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
