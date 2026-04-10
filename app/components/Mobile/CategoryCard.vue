<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'

interface Props {
  name: string
  image: string
  slug: string
}

const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
defineProps<Props>()

const localePath = useLocalePath()
</script>

<template>
  <NuxtLinkLocale
    :to="localePath(`/category/${slug}`)"
    class="group/item block rounded-[20px] bg-white p-4 pt-3 md:p-5 h-[110px] md:h-[164px] relative overflow-hidden"
  >
    <!-- Image -->
    <h3 class="relative z-20 font-medium md:font-semibold group-hover/item:font-bold group-hover/item:underline  text-sm md:text-base leading-6 text-neutral-900 dark:text-white group-hover/item:text-primary-500 transition-all duration-300">
      {{ name }}
    </h3>
    <div
      :class="[isMobile && 'max-h-[100px] w-auto']"
      class=" w-full h-full flex-center transition-colors  duration-300 absolute bottom-0 right-0 translate-1/4"
    >
      <div class="rounded-tl-[20px] overflow-hidden h-full">
        <NuxtImg
          :src="image"
          :alt="name"
          class=" h-full aspect-square  object-contain transform transition-transform duration-500 group-hover/item:scale-110"
        />
      </div>
    </div>
  </NuxtLinkLocale>
</template>
