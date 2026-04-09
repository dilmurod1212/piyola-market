<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'

const { width } = useWindowSize({ initialWidth: 400 })
const carousel = useTemplateRef('carouselRef')

defineProps<{
  images: string[]
}>()

const previewIndex = ref(0)
const previewOpen = ref(false)

const isMobile = computed(() => width.value < 768)
const canNext = computed(() => carousel.value?.emblaApi?.canScrollNext())

const openPreview = (index: number) => {
  previewIndex.value = index
  previewOpen.value = true
}
</script>

<template>
  <div>
    <UCarousel
      v-bind="$attrs"
      ref="carouselRef"
      v-slot="{ item, index }"
      :items="images"
      :arrows="!isMobile && canNext"
      :prev="{ icon: 'i-heroicons-arrow-left', size: 'lg' }"
      :next="{ icon: 'i-heroicons-arrow-right', size: 'lg' }"
      :ui="{
        item: 'basis-auto ps-2 md:ps-2.5 first:ps-0',
        container: 'ms-0 gap-0'
      }"
      :autoplay="false"
      drag-free
      wheel-gestures
    >
      <div class="w-[60px] md:w-[75px] h-20 md:h-[100px] rounded-xl overflow-hidden bg-gray-100 cursor-pointer hover:shadow-sm transition-all duration-200">
        <NuxtImg
          :src="item"
          width="75"
          height="100"
          fit="cover"
          loading="lazy"
          class="w-full h-full object-cover"
          @click="openPreview(index)"
        />
      </div>
    </UCarousel>
    <LazyProductMediapreview
      v-model:index="previewIndex"
      v-model:open="previewOpen"
      :initial-index="previewIndex"
      :images="images"
    />
  </div>
</template>
