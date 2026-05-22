<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import { useDevice } from '~/composables/useDevice'

const { t } = useI18n()
const localePath = useLocalePath()

const authStore = useAuthStore()
const { isMobile } = useDevice()

definePageMeta({
  middleware: ['checker'],
  layout: 'default'
})

useSeoMeta({
  title: () => t('profile.title'),
  robots: 'noindex, nofollow'
})

const breadcrumbs = computed(() => [
  { label: t('header.home'), to: localePath('/') },
  { label: t('profile.title') }
])

watch(() => isMobile.value, (value: boolean) => {
  if (!value && !authStore.user) navigateTo(localePath('/'))
}, { immediate: true })
</script>

<template>
  <div>
    <template v-if="isMobile">
      <NuxtPage />
    </template>
    <template v-else>
      <div class=" py-6 min-h-dvh">
        <UContainer class=" ">
          <div class="pb-5">
            <Breadcrumbs
              :items="breadcrumbs"
            />
          </div>
          <div class="flex gap-5">
            <ProfileSidebar />
            <div class="w-full">
              <NuxtPage />
            </div>
          </div>
        </UContainer>
      </div>
    </template>
  </div>
</template>
