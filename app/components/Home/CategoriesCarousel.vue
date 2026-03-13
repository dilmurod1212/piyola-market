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

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <div class="">
    <div
      v-if="commonStore.categoriesLoading"
      class="flex items-center justify-center gap-[20px]"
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
          container: 'items-stretch',
          viewport: 'px-0',
          item: 'basis-1/2 md:basis-1/3 lg:basis-1/4',
          prev: 'start-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer',
          next: 'end-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer'
        }"
        :loop="loop"
        :arrows="arrows"
        :autoplay="autoplay ? { delay: autoplay } : false"
      >
        <NuxtLinkLocale
          :to="`/category/${item.slug}`"
          class="group/item flex flex-col items-center gap-2 "
        >
          <!-- Image -->
          <div
            :class="[isMobile && 'min-w-[100px] min-h-[100px]']"
            class="min-w-[90px] min-h-[90px] w-full h-full rounded-full overflow-hidden border border-transparent group-hover/item:border-primary-500 transition-colors duration-300"
          >
            <NuxtImg
              :src="item.image"
              :alt="item.name[locale]"
              :placeholder="placeholderImg"
              class="w-full h-full aspect-square object-cover transform transition-transform duration-500 group-hover/item:scale-110"
              draggable="false"
              preload
              fetchpriority="high"
            />
          </div>

          <!-- Name -->
          <div class="rounded-2xl py-6 px-2  flex-center bg-white -translate-y-1/2 w-full group-hover/item:shadow-sm transition duration-300">
            <span class="font-medium line-clamp-1 md:font-semibold group-hover/item:font-bold group-hover/item:underline  text-sm md:text-base leading-6 text-center text-neutral-900 dark:text-white group-hover/item:text-primary-500 transition-all duration-300">
              {{ item.name[locale] }}
            </span>
          </div>
        </NuxtLinkLocale>
      </UCarousel>

      <!-- Side Shadows (Gradients) -->
      <div
        v-if="gradient"
        class="absolute inset-y-0 left-0 w-[50px] md:w-[100px] bg-linear-to-r from-secondary-300/95 to-transparent pointer-events-none dark:from-neutral-900/95 z-10"
      />
      <div
        v-if="gradient"
        class="absolute inset-y-0 right-0 w-[50px] md:w-[100px] bg-linear-to-l from-secondary-300/95 to-transparent pointer-events-none dark:from-neutral-900/95 z-10"
      />
    </div>
  </div>
</template>
