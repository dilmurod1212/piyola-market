<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core'

const router = useRouter()
const { y } = useWindowScroll()

const localePath = useLocalePath()

withDefaults(defineProps<{
  title?: string
  fixed?: boolean
  leftBtnUrl?: string
  showLeft?: boolean
  showFixedHeader?: boolean | undefined
}>(), {
  showLeft: true,
  showFixedHeader: undefined
})
</script>

<template>
  <div
    class="md:hidden py-3 rounded-b-2xl mb-2 bg-white sticky top-0 z-40 transition-all duration-300"
    :class="[{ 'max-md:shadow-lg bg-white! translate-y-0': showFixedHeader ?? y > 50 }, fixed && '-translate-y-full shadow-lg bg-white! fixed! w-full top-0 left-0 z-20']"
  >
    <pre>{{ showFixedHeader }}</pre>
    <UContainer class="space-y-2">
      <div class="grid grid-cols-5 items-center gap-2">
        <div class="col-span-1">
          <slot name="left">
            <UButton
              v-if="showLeft"
              icon="i-lucide-arrow-left"
              size="xl"
              class="rounded-full bg-muted"
              variant="ghost"
              @click="leftBtnUrl ? navigateTo(localePath(leftBtnUrl)) : router.back()"
            />
          </slot>
        </div>
        <div class="col-span-3">
          <slot name="center">
            <h1 class="text-xl sm:text-2xl text-black font-semibold text-center">
              {{ title }}
            </h1>
          </slot>
        </div>
        <div class="col-span-1 flex justify-end">
          <slot name="right" />
        </div>
      </div>
      <div v-if="$slots.content">
        <slot name="content" />
      </div>
    </UContainer>
  </div>
</template>
