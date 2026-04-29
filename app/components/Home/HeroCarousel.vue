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
</script>

<template>
  <section class="md:py-6">
    <div
      v-if="commonStore.bannersLoading"
      class=" rounded-2xl  lg:rounded-[30px] aspect-520/141 w-full overflow-hidden"
    >
      <USkeleton
        class="size-full"
      />
    </div>

    <div
      v-if="items.length && !commonStore.bannersLoading"
      class="relative group"
    >
      <UCarousel
        ref="carouselRef"
        v-slot="{ item, index }"
        :items="items"
        :ui="{
          item: 'basis-[90%] md:basis-full justify-center',
          viewport: 'px-0!',
          prev: 'start-6! z-20! bg-gray-600/50! text-white! border-gray-600/50! cursor-pointer',
          next: 'end-6! z-20! bg-gray-600/50! text-white! border-gray-600/50! cursor-pointer'
        }"
        loop
        :arrows="!isMobile"
        :autoplay="{ delay: 3000 }"
        :prev="{ color: 'primary' }"
        :next="{ variant: 'solid' }"
      >
        <NuxtLink
          :to="item.link"
          class="relative w-full aspect-520/141 h-hull rounded-2xl  lg:rounded-[30px] overflow-hidden block group/item"
        >
          <AppImg
            :src="item.src"
            :alt="'Slider Image ' + (index + 1)"
            class="  w-full h-full  transform transition-transform duration-700 group-hover/item:scale-105"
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
