<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const isLogoutModalOpen = ref(false)

const navigations = ref([
  {
    label: 'Buyurtmalarim',
    icon: 'i-lucide-book-open',
    to: '/profile/orders'
  },
  {
    label: 'Sharhlarim',
    icon: 'i-lucide-database',
    to: '/profile/comments'
  },
  {
    label: 'Ma’lumotlarim',
    icon: 'i-lucide-box',
    to: '/profile/info'
  },
  {
    label: 'Hisobdan chiqish',
    icon: 'i-lucide-circle-help',
    onSelect: () => { isLogoutModalOpen.value = true }
  }
])

const handleLogout = () => {
  authStore.logout()
  isLogoutModalOpen.value = false
  navigateTo('/')
}
</script>

<template>
  <div class="p-6 h-fit rounded-3xl bg-secondary-50 w-[400px] lg:shrink-0">
    <UUser
      class="mb-4"
      :name="authStore.user?.name || 'Foydalanuvchi'"
      size="xl"
      :ui="{ name: 'text-xl font-bold' }"
      :avatar="{
        icon: 'i-lucide-image'
      }"
    />
    <UNavigationMenu
      :items="navigations"
      orientation="vertical"
      :ui="{
        link: 'text-base px-4 py-3 gap-4 rounded-xl overflow-hidden'
      }"
    />
    <UModal v-model:open="isLogoutModalOpen">
      <template #body>
        <div class="h-full flex flex-col justify-between">
          <div>
            <h3 class="text-xl font-bold mb-2">
              Hisobdan chiqish
            </h3>
            <p class="text-gray-500 font-medium text-base">
              Haqiqatan ham hisobdan chiqmoqchimisiz?
            </p>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-3 w-full">
          <UButton
            color="neutral"
            variant="ghost"
            size="lg"
            class="rounded-xl flex justify-center flex-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 font-bold"
            @click="isLogoutModalOpen = false"
          >
            Bekor qilish
          </UButton>
          <UButton
            color="error"
            variant="solid"
            size="lg"
            class="rounded-xl flex-1 font-bold flex justify-center"
            @click="handleLogout"
          >
            Ha, chiqish
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
