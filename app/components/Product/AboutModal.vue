<script setup lang="ts">
import { useDevice } from '#imports'
import { UDrawer, UModal } from '#components'
import type { Product } from '~/types/product.types'

const { locale } = useI18n()
const { isMobile } = useDevice()
defineProps<{
  product: Product
}>()

const isOpen = defineModel<boolean>({ default: false })
</script>

<template>
  <component
    :is="isMobile ? UDrawer : UModal"
    v-model:open="isOpen"
    :handle="isMobile"
    :ui="{
      handle: 'mb-4'
    }"
    class="min-h-[60dvh] max-h-[90dvh]"
    :class="{ 'min-w-150 max-w-220 h-full': !isMobile }"
  >
    <template #content>
      <div
        ref="drawerContentRef"
        class="relative overflow-y-auto"
      >
        <div
          v-if="!isMobile"
          class="sticky top-0 z-40 flex justify-end p-4 pointer-events-none"
        >
          <UButton
            size="lg"
            variant="soft"
            icon="i-heroicons-x-mark-20-solid"
            class="rounded-full bg-white/70 backdrop-blur-xs shadow-md pointer-events-auto"
            @click="isOpen = false"
          />
        </div>

        <!-- Content -->
        <div :class="{ '-mt-15': !isMobile }">
          <div v-html="cleanHTMLContent(product.short_description[locale])" />
        </div>
      </div>
    </template>
  </component>
</template>
