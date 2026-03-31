<script setup lang="ts">
const { locale } = useI18n()
const commonStore = useCommonStore()

interface Props {
  isMobile?: boolean
  loop?: boolean
  arrows?: boolean
  gradient?: boolean
  autoplay?: number | boolean
  ui?: {
    container?: string
    item?: string
    prev?: string
    next?: string
    viewport?: string
  }
  imageClass?: string
}

withDefaults(defineProps<Props>(), {
  arrows: true,
  loop: true,
  gradient: true,
  isMobile: false,
  autoplay: 5000
})

const loadedImages = ref<Set<string>>(new Set())

onMounted(() => {
  commonStore.fetchCategories()
})

const onImageLoad = (src: string) => {
  loadedImages.value = new Set([...loadedImages.value, src])
}

const isLoaded = (src: string) => loadedImages.value.has(src)
</script>

<template>
  <div class="">
    <div
      v-if="commonStore.categoriesLoading"
      class="flex items-center justify-center gap-5"
    >
      <div
        v-for="i in 6"
        :key="i"
        class="flex flex-col items-center gap-2"
      >
        <!-- Image Skeleton -->
        <USkeleton class="w-[192px] h-[192px] rounded-full" />
        <!-- Name Skeleton -->
        <USkeleton class="w-24 h-6 rounded-md" />
      </div>
    </div>

    <!-- Categories Grid -->
    <div
      v-else
      class="relative group"
    >
      <UCarousel
        v-slot="{ item }"
        v-bind="$attrs"
        :items="commonStore.categories"
        :ui="ui ? ui : {
          container: 'gap-[20px]',
          item: 'basis-1/3 md:basis-1/4 lg:basis-1/6',
          prev: 'start-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer',
          next: 'end-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer'
        }"
        :loop="loop"
        :arrows="arrows"
        :autoplay="autoplay ? { delay: autoplay } : false"
      >
        <NuxtLinkLocale
          :to="`/category/${item.slug}`"
          class="group/item flex flex-col items-center gap-2"
        >
          <!-- Image -->
          <div
            :class="[isMobile && 'min-w-[100px] min-h-[100px]']"
            class="min-w-[90px] min-h-[90px] w-full h-full max-w-[192px] max-h-[192px] rounded-full overflow-hidden border border-transparent group-hover/item:border-primary-500 transition-colors duration-300"
          >
            <div class="relative">
              <!--              <img -->
              <!--                v-if="!isLoaded(item.image as string)" -->
              <!--                :src="placeholderImg" -->
              <!--                alt="Loading..." -->
              <!--                class="absolute inset-0 w-full h-full object-cover" -->
              <!--              > -->

              <!-- Actual Image -->
              <img
                :src="item.image as string"
                :alt="item.name[locale]"
                class="w-full h-full aspect-square object-cover transform transition-transform duration-500 group-hover/item:scale-110"
                draggable="false"
                fetchpriority="high"
                width="100"
                height="100"
                @load="onImageLoad(item.image as string)"
              >
            </div>
          </div>

          <!-- Name -->
          <span class="font-medium md:font-semibold group-hover/item:font-bold group-hover/item:underline  text-sm md:text-base leading-6 text-center text-neutral-900 dark:text-white group-hover/item:text-primary-500 transition-all duration-300">
            {{ item.name[locale] }}
          </span>
        </NuxtLinkLocale>
      </UCarousel>

      <!-- Side Shadows (Gradients) -->
      <div
        v-if="gradient"
        class="absolute inset-y-0 left-0 w-[50px] md:w-[100px] bg-linear-to-r from-white to-transparent pointer-events-none dark:from-neutral-900/95 z-10"
      />
      <div
        v-if="gradient"
        class="absolute inset-y-0 right-0 w-[50px] md:w-[100px] bg-linear-to-l from-white to-transparent pointer-events-none dark:from-neutral-900/95 z-10"
      />
    </div>
  </div>
</template>
