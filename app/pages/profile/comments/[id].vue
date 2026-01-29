<script setup lang="ts">
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const overlay = useOverlay()
const localePath = useLocalePath()
const { t } = useI18n()

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')

const selectedRating = ref(0)

useSeoMeta({
  title: t('common.write_review')
})

definePageMeta({
  middleware: ['checker'],
  layout: 'default',
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})

watch(() => isSmaller.value, (value) => {
  if (!value)navigateTo(localePath('/profile/comments'))
})
</script>

<template>
  <div>
    <MobilePageHeader
      :title="t('common.write_review')"
    >
      <template #left>
        <UButton
          :to="localePath('/profile/comments')"
          icon="i-heroicons-x-mark"
          size="xl"
          class="rounded-full bg-muted"
          variant="ghost"
        />
      </template>
    </MobilePageHeader>
    <UContainer class="py-4 sm:py-6 rounded-2xl bg-white">
      <CommentModalBody v-model="selectedRating" />
    </UContainer>
  </div>
</template>
