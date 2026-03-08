<script setup lang="ts">
import type { Banner } from '~/types/other.types'

const commonStore = useCommonStore()
const { isMobile } = useDevice()

const items = computed(() => {
  if (!commonStore.banners?.length) return []
  return commonStore.banners.filter((banner: Banner) => banner.is_active && banner.type === 'site_main').map((banner: Banner) => ({
    src: banner.image,
    link: banner.url || '#'
  }))
})

const carouselRef = ref()

onMounted(() => {
  commonStore.fetchBanners()
})
</script>

<template>
  <section class="py-6 overflow-hidden">
    <div
      v-if="commonStore.bannersLoading && !items.length"
      class="flex justify-center overflow-hidden gap-5"
    >
      <div
        v-for="i in 3"
        :key="i"
        class="shrink-0 basis-[85%] md:basis-[70%] h-44 md:h-50 lg:h-55 lg:basis-[50%] flex justify-center"
      >
        <div class="slider-item relative w-full h-80 rounded-[30px] overflow-hidden">
          <USkeleton class="absolute inset-0 w-full h-full" />
        </div>
      </div>
    </div>

    <div
      v-else
      class="relative group"
    >
      <UCarousel
        ref="carouselRef"
        v-slot="{ item, index }"
        :items="items"
        :ui="{
          container: '',
          item: 'basis-[85%] md:basis-[70%] lg:basis-[50%] justify-center',
          prev: 'start-6! z-20! bg-gray-600/50! text-white! border-gray-600/50! cursor-pointer',
          next: 'end-6! z-20! bg-gray-600/50! text-white! border-gray-600/50! cursor-pointer',
          viewport: 'lg:rounded-[30px]'
        }"
        loop
        :arrows="!isMobile"
        :autoplay="{ delay: 3000 }"
        :prev="{ color: 'primary' }"
        :next="{ variant: 'solid' }"
      >
        <NuxtLink
          :to="item.link"
          class=" relative w-full rounded-[30px] overflow-hidden block group/item"
        >
          <AppImg
            :src="item.src"
            :alt="'Slider Image ' + (index + 1)"
            class=" inset-0 w-full h-full transform transition-transform duration-700 group-hover/item:scale-105"
            draggable="false"
            preload
            fetchpriority="high"
            loading="eager"
          />

          <!-- Hover Overlay Effect -->
          <div
            class="absolute inset-0 bg-primary/0 group-hover/item:bg-primary/10 transition-colors duration-300 pointer-events-none"
          />
        </NuxtLink>
      </UCarousel>
    </div>
  </section>
</template>

<style scoped>
.slider-item {
  width: 100%;
  //padding-bottom: calc(253 / 610 * 100%);
  position: relative;
  height: 0;
}
</style>
