<script setup lang="ts">
import type { Banner } from '~/types/other.types'

const commonStore = useCommonStore()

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
    <UContainer>
      <!-- Loading State -->
      <div
        v-if="commonStore.bannersLoading && !items.length"
        class="flex justify-center overflow-hidden gap-5"
      >
        <div
          v-for="i in 3"
          :key="i"
          class="shrink-0 basis-[85%] md:basis-[70%] lg:basis-[50%] flex justify-center"
        >
          <div class="slider-item relative w-full rounded-[30px] overflow-hidden">
            <USkeleton class="absolute inset-0 w-full h-full" />
          </div>
        </div>
      </div>

      <div
        v-else-if="items.length"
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
            viewport: 'rounded-[30px]'
          }"
          loop
          arrows
          :autoplay="{ delay: 3000 }"
          :prev="{ color: 'primary' }"
          :next="{ variant: 'solid' }"
        >
          <NuxtLink
            :to="item.link"
            class="slider-item relative w-full rounded-[30px] overflow-hidden block group/item"
          >
            <NuxtImg
              :src="item.src"
              :alt="'Slider Image ' + (index + 1)"
              class="absolute inset-0 w-full h-full object-cover transform transition-transform duration-700 group-hover/item:scale-105"
              draggable="false"
              fetchpriority="high"
              loading="eager"
            />

            <!-- Hover Overlay Effect -->
            <div
              class="absolute inset-0 bg-black/0 group-hover/item:bg-black/10 transition-colors duration-300 pointer-events-none"
            />
          </NuxtLink>
        </UCarousel>

        <!-- Custom Overlays/Masks (Sides) -->
        <div
          class="absolute inset-y-0 left-0 w-[5%] md:w-[15%] bg-linear-to-r from-white/90 to-transparent pointer-events-none dark:from-neutral-900/90 rounded-l-[30px] z-10"
        />
        <div
          class="absolute inset-y-0 right-0 w-[5%] md:w-[15%] bg-linear-to-l from-white/90 to-transparent pointer-events-none dark:from-neutral-900/90 rounded-r-[30px] z-10"
        />
      </div>
    </UContainer>
  </section>
</template>

<style scoped>
.slider-item {
  width: 100%;
  padding-bottom: calc(253 / 610 * 100%);
  position: relative;
  height: 0;
}
</style>
