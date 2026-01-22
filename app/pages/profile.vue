<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'

const { t } = useI18n()
const localePath = useLocalePath()

definePageMeta({
  middleware: ['checker']
})
const breadcrumbs = computed(() => [
  { label: t('header.home'), to: localePath('/') },
  { label: t('profile.title') }
])
</script>

<template>
  <div class="py-6 bg-muted min-h-screen">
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
