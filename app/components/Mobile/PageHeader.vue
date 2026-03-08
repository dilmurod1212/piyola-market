<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core'

const router = useRouter()
const { y } = useWindowScroll()

const localePath = useLocalePath()

const props = withDefaults(defineProps<{
  title?: string
  fixed?: boolean
  leftBtnUrl?: string | any
  showLeft?: boolean
  showFixedHeader?: boolean | undefined
}>(), {
  showLeft: true,
  showFixedHeader: undefined
})

const handleClickLeftButton = () => {
  if (!props.leftBtnUrl) router.back()
  else if (typeof props?.leftBtnUrl === 'string') navigateTo(localePath(props.leftBtnUrl))
  else navigateTo(props.leftBtnUrl)
}
</script>

<template>
  <div
    class="md:hidden py-3 rounded-b-2xl mb-2 bg-secondary-300 sticky top-0 z-40 transition-all duration-300"
    :class="[{ 'max-md:shadow-lg bg-secondary-300! translate-y-0': showFixedHeader ?? y > 50 }, fixed && '-translate-y-full shadow-lg bg-white! fixed! w-full top-0 left-0 z-20']"
  >
    <UContainer class="space-y-2">
      <div class="grid grid-cols-5 items-center gap-2">
        <div class="col-span-1">
          <slot name="left">
            <AppGlassCard
              v-if="showLeft"
              rounded
              class="h-11 w-11 flex-center p-0! cursor-pointer"
              @click="handleClickLeftButton"
            >
              <UIcon
                name="i-lucide-chevron-left"
                class="w-6 h-6"
              />
            </AppGlassCard>
          </slot>
        </div>
        <div class="col-span-3">
          <slot name="center">
            <h1 class="text-xl sm:text-2xl text-primary font-semibold text-center">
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
