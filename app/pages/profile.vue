<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import { useWindowSize } from '@vueuse/core'

const { t } = useI18n()
const localePath = useLocalePath()
const { width } = useWindowSize({ initialWidth: 400 })

const authStore = useAuthStore()
const isMobile = computed(() => width.value < 768)

definePageMeta({
  middleware: ['checker'],
  layout: 'default'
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
    <div class="md:hidden w-full">
      <NuxtPage />
    </div>
    <div class="max-md:hidden py-6 bg-muted min-h-dvh">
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
  </div>
</template>
