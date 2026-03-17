<script setup lang="ts">
import type { Product, ProductSku } from '~/types/product.types'
import { useDevice } from '#imports'

interface MediaFile {
  type: 'image' | 'video'
  url: string
  thumbnail?: string
}

const props = withDefaults(defineProps<{
  product?: Product
  activeSku?: ProductSku | null
  initialIndex?: number
  images?: string[]
}>(), {
  initialIndex: 0
})

const { isMobile } = useDevice()
const currentIndex = defineModel<number>('index', { default: 0 })
const isOpen = defineModel<boolean>('open', { default: false })
const carousel = ref()
const activeIndex = ref(0)

const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v']

const files = computed<MediaFile[]>(() => {
  const mediaFiles: MediaFile[] = []
  if (props.images?.length) {
    props.images.forEach((image) => {
      mediaFiles.push({ type: 'image', url: image })
    })
    return mediaFiles
  }
  if (props.activeSku && (props.activeSku.main_image || props.activeSku?.images?.length)) {
    mediaFiles.push({
      type: 'image',
      url: props.activeSku.main_image as string
    })

    props.activeSku?.images?.forEach((url) => {
      mediaFiles.push({
        type: 'image',
        url
      })
    })
    props.activeSku?.videos?.forEach((video: any) => {
      mediaFiles.push({
        type: 'video',
        url: typeof video === 'string' ? video : video.url,
        thumbnail: typeof video === 'object' ? video.thumbnail : undefined
      })
    })
  } else {
    if (props.product?.main_image) {
      mediaFiles.push({
        type: 'image',
        url: props.product.main_image
      })
    }

    props.product?.product_images?.forEach((url) => {
      mediaFiles.push({
        type: 'image',
        url
      })
    })
    props.product?.videos?.forEach((video: any) => {
      mediaFiles.push({
        type: 'video',
        url: typeof video === 'string' ? video : video.url,
        thumbnail: typeof video === 'object' ? video.thumbnail : undefined
      })
    })
  }

  return mediaFiles
})

watch(() => isOpen.value, (val) => {
  if (val) {
    nextTick(() => {
      // carousel.value?.emblaApi?.scrollTo(currentIndex.value)
    })
  }
})

const onSelect = (index: number) => {
  activeIndex.value = index
  if (playingVideo.value !== null && playingVideo.value !== index) {
    playingVideo.value = null
  }
}

const close = () => {
  playingVideo.value = null
  isOpen.value = false
}

const playingVideo = ref<number | null>(null)

const toggleVideo = (index: number) => {
  playingVideo.value = playingVideo.value === index ? null : index
}

const isNearActive = (index: number): boolean => {
  return Math.abs(index - currentIndex.value) <= 1
}
</script>

<template>
  <!-- Mobile Drawer -->
  <USlideover
    v-if="isMobile"
    v-model:open="isOpen"
    side="bottom"
    :ui="{
      content: 'h-[90dvh] rounded-t-2xl bg-white',
      body: 'p-0'
    }"
  >
    <template #content>
      <div class="flex flex-col h-full relative">
        <div class="flex items-center justify-center py-3 relative mt-3">
          <span class="text-base font-medium text-neutral-900">
            {{ currentIndex + 1 }}/{{ files.length }}
          </span>
          <button
            name="close button"
            aria-label="close button"
            class="absolute right-4 w-8 h-8 flex items-center justify-center"
            @click="close"
          >
            <UIcon
              name="i-heroicons-x-mark"
              class="w-6 h-6 text-neutral-600"
            />
          </button>
        </div>

        <div class="flex-1 flex items-center justify-center p-1 overflow-hidden">
          <UCarousel
            ref="carousel"
            v-slot="{ item, index }"
            :items="files"
            :start-index="initialIndex"
            :ui="{
              item: 'basis-full',
              container: 'rounded-2xl'
            }"
            @select="onSelect"
          >
            <div class="w-full h-full flex items-center justify-center will-change-transform">
              <template v-if="item.type === 'image'">
                <img
                  :src="item.url"
                  :loading="isNearActive(index) ? 'eager' : 'lazy'"
                  alt="Preview"
                  class="max-w-full max-h-[80dvh] object-contain rounded-2xl"
                >
              </template>

              <template v-else-if="item.type === 'video'">
                <div class="relative w-full h-full flex items-center justify-center">
                  <video
                    v-if="playingVideo === index"
                    :src="item.url"
                    class="max-w-full max-h-[80dvh] object-contain rounded-2xl"
                    controls
                    autoplay
                  />
                  <template v-else>
                    <img
                      :src="item.thumbnail || item.url"
                      loading="lazy"
                      alt="Video thumbnail"
                      class="max-w-full max-h-[80dvh] object-contain rounded-2xl"
                    >
                    <button
                      name="thumbnail button"
                      aria-label="thumbnail button"
                      class="absolute inset-0 flex items-center justify-center"
                      @click="toggleVideo(index)"
                    >
                      <div class="w-16 h-16 bg-primary/50 rounded-full flex items-center justify-center">
                        <UIcon
                          name="i-heroicons-play-solid"
                          class="w-8 h-8 text-white ml-1"
                        />
                      </div>
                    </button>
                  </template>
                </div>
              </template>
            </div>
          </UCarousel>
        </div>
      </div>
    </template>
  </USlideover>

  <!-- Desktop Modal -->
  <UModal
    v-else
    v-model:open="isOpen"
    fullscreen
    :ui="{
      content: 'bg-transparent shadow-none overflow-visible p-0',
      overlay: 'bg-primary/80'
    }"
  >
    <template #content>
      <div class="h-full w-full relative flex items-center justify-center">
        <!-- Close button -->
        <button
          name="close button"
          aria-label="close button"
          class="absolute top-6 right-6 w-9 h-9 flex items-center justify-center bg-white rounded-full z-10 hover:bg-neutral-100 transition-colors shadow-lg"
          @click="close"
        >
          <UIcon
            name="i-heroicons-x-mark"
            class="w-6 h-6 text-neutral-900"
          />
        </button>

        <!-- Navigation arrows -->
        <button
          :disabled="activeIndex === 0"
          name="scrollPrev button"
          aria-label="scrollPrev button label"
          class="absolute left-6 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white rounded-full shadow-lg hover:bg-neutral-50 transition-colors z-10"
          @click="carousel?.emblaApi?.scrollPrev()"
        >
          <UIcon
            name="i-heroicons-arrow-left"
            class="w-6 h-6 text-neutral-900"
          />
        </button>

        <button
          :disabled="activeIndex === files?.length-1"
          name="scrollNext button"
          aria-label="scrollNext button label"
          class="absolute right-6 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white rounded-full shadow-lg hover:bg-neutral-50 transition-colors z-10"
          @click="carousel?.emblaApi?.scrollNext()"
        >
          <UIcon
            name="i-heroicons-arrow-right"
            class="w-6 h-6 text-neutral-900"
          />
        </button>

        <!-- Media Carousel - fixed container -->
        <div class=" h-[95dvh] flex items-center justify-center">
          <UCarousel
            ref="carousel"
            v-slot="{ item, index }"
            :items="files"
            :ui="{
              item: 'basis-full flex items-center justify-center my-auto h-full',
              viewport: 'h-full',
              container: 'items-stretch h-full'
            }"
            class="h-full w-full flex-center"
            :start-index="initialIndex"
            @select="onSelect"
          >
            <!-- GPU-accelerated slide wrapper -->
            <div
              class="w-full h-full flex items-center justify-center transform-gpu backface-hidden"
            >
              <!-- Image -->
              <template v-if="item.type === 'image'">
                <img
                  :src="item.url"
                  :loading="isNearActive(index) ? 'eager' : 'lazy'"
                  alt="Preview"
                  class="max-h-[95dvh] h-full max-w-full w-auto object-contain rounded-2xl bg-white shadow-2xl"
                >
              </template>

              <!-- Video -->
              <template v-else-if="item.type === 'video'">
                <div class="relative flex items-center justify-center rounded-2xl overflow-hidden bg-white shadow-2xl max-h-[95dvh]">
                  <template v-if="playingVideo === index">
                    <video
                      :src="item.url"
                      class="max-w-full max-h-[95dvh] object-contain"
                      controls
                      autoplay
                    />
                  </template>
                  <template v-else>
                    <img
                      :src="item.thumbnail || item.url"
                      loading="lazy"
                      alt="Video thumbnail"
                      class="max-w-full max-h-[95dvh] object-contain"
                    >
                    <button
                      name="play button"
                      aria-label="play button label"
                      class="absolute inset-0 flex items-center justify-center"
                      @click="toggleVideo(index)"
                    >
                      <div class="w-20 h-20 bg-primary/50 rounded-full flex items-center justify-center hover:bg-primary/70 transition-colors">
                        <UIcon
                          name="i-heroicons-play-solid"
                          class="w-10 h-10 text-white ml-1"
                        />
                      </div>
                    </button>
                  </template>
                </div>
              </template>
            </div>
          </UCarousel>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style>
button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
</style>
