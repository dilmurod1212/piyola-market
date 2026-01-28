<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const { t } = useI18n()
const localePath = useLocalePath()
const breakpoints = useBreakpoints(breakpointsTailwind)

const isSmaller = breakpoints.smallerOrEqual('md')

definePageMeta({
  middleware: ['checker'],
  layout: isSmaller ? 'mobile' : 'default'
})

const breadcrumbs = computed(() => [
  { label: t('header.home'), to: localePath('/') },
  { label: t('profile.title') }
])
</script>

<template>
  <div>
    <div class="md:hidden w-full">
      <NuxtPage />
    </div>
    <div class="max-md:hidden py-6 bg-muted min-h-screen">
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
