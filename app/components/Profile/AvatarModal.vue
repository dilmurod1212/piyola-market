<script setup lang="ts">
import { createObjectUrl } from '~/utils'
import { useFileUploader } from '~/composables/useFileUploader'
import { UserService } from '~/services/user.api'
import { useAuthStore } from '~/stores/auth'

const { uploadFile, createFileFromUrl } = useFileUploader()
const authStore = useAuthStore()
const overlay = useOverlay()

const loading = ref(false)
const colors = ref<string[]>(['#EEEFF2', '#FAF1CA', '#E6F9E8', '#E5F6F4', '#E6F3F9', '#EFEDF6', '#F7EAF5'])
const avatars = ref([
  '/avatars/Dove.webp',
  '/avatars/Panda.webp',
  '/avatars/Eagle.webp',
  '/avatars/FullMoonFace.webp',
  '/avatars/NewMoonFace.webp',
  '/avatars/Bear.webp',
  '/avatars/Hamster.webp',
  '/avatars/Alien.webp',
  '/avatars/BabyChick.webp',
  '/avatars/Collision.webp',
  '/avatars/Fire.webp'
])

const files = ref<File[]>([])
const selectedColor = ref<string>('#FAF1CA')
const selectedAvatar = ref<string>('')

const setColor = (color: string) => {
  selectedColor.value = color
}
const setAvatar = (avatar: string) => {
  clearAvatar()
  selectedAvatar.value = avatar
}

const clearAvatar = () => {
  files.value = []
  selectedAvatar.value = ''
}

const updateAvatar = async () => {
  if (files.value.length || selectedAvatar.value) {
    try {
      loading.value = true
      const file = files.value.length ? files.value[0] : await createFileFromUrl(selectedAvatar.value)
      const { data } = await uploadFile({ file })
      const payload = {
        avatar_bg_color: selectedColor.value,
        avatar_icon: data.url
      }
      const { user } = await UserService.updateUser(payload)
      authStore.setUser(user)
      overlay.closeAll()
    } catch (e) {
      console.log(e)
    } finally {
      loading.value = false
    }
  }
}

onMounted(() => {})
</script>

<template>
  <UModal
    title="Yangi avatar"
    class="max-w-120 rounded-3xl"
    :close="{
      color: 'primary',
      variant: 'ghost',
      class: 'rounded-full border-none bg-[#F4F4F4]'
    }"
    :ui="{ title: 'text-2xl font-semibold', header: 'border-none', body: 'py-2', footer: 'border-none' }"
  >
    <template #body>
      <div class="max-w-md">
        <div
          class="w-30 h-30 relative group rounded-full flex justify-center items-center mx-auto mb-6 overflow-hidden"
          :style="{ background: selectedColor }"
        >
          <div
            v-if="selectedAvatar || files.length"
            class="absolute inset-0 z-20 bg-black/60  opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex justify-center items-center"
          >
            <UIcon
              name="i-lucide-trash-2"
              class="text-2xl text-white hover:text-red-500 transition-colors"
              @click="clearAvatar"
            />
          </div>
          <div
            v-if="files.length"
            class="size-full"
          >
            <NuxtImg
              :src="createObjectUrl(files[0] as File)"
              class="size-full object-cover"
            />
          </div>
          <div v-else-if="selectedAvatar">
            <NuxtImg
              :src="selectedAvatar"
              class="w-15"
            />
          </div>
          <i
            v-else
            class="icon-profile text-[60px] text-gray"
          />
        </div>
        <div class="flex justify-between items-center my-6">
          <div
            v-for="color in colors"
            :key="`color-${color}`"
            class="w-11 h-11 flex justify-center items-center p-0.5 border  rounded-full cursor-pointer"
            :style="{ borderColor: selectedColor === color ? color : 'transparent', cursor: selectedColor === color ? 'default' : 'pointer' }"
            @click="setColor(color)"
          >
            <div
              class="size-full rounded-full"
              :style="{ background: color }"
            />
          </div>
        </div>
        <div class="p-5 rounded-2xl bg-muted grid grid-cols-4 gap-4 md:gap-6">
          <div class="flex justify-center items-center">
            <CommentFIleUploder
              v-model:files="files"
              :preview="false"
              :multiple="false"
              accept="image/*"
            >
              <div class="w-14 h-14 rounded-full flex justify-center items-center bg-black hover:opacity-70 transition-opacity cursor-pointer ">
                <IconCameraStroke class="text-white text-3xl" />
              </div>
            </CommentFIleUploder>
          </div>
          <div
            v-for="avatar in avatars"
            :key="avatar"
            class=" flex justify-center items-center"
          >
            <NuxtImg
              :src="avatar"
              class="w-14 hover:opacity-75 cursor-pointer transition-opacity"
              @click="setAvatar(avatar)"
            />
          </div>
        </div>
      </div>
    </template>
    <template #footer>
      <UButton
        label="Tanlash"
        :loading="loading"
        color="neutral"
        class="h-14 font-base rounded-2xl disabled:cursor-not-allowed!"
        block
        @click="updateAvatar"
      />
    </template>
  </UModal>
</template>
