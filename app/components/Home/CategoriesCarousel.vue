<script setup lang="ts">
const { locale } = useI18n()
const commonStore = useCommonStore()
const { isMobile } = useDevice()
interface Props {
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
      v-else-if="commonStore.categories.length"
      class="relative group"
    >
      <UCarousel
        v-slot="{ item }"
        v-bind="$attrs"
        :items="commonStore.categories"
        :ui="ui ? ui : {
          container: 'items-stretch',
          viewport: 'px-0',
          item: 'basis-1/2 md:basis-1/3 lg:basis-1/5 ',
          prev: 'start-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer',
          next: 'end-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer'
        }"
        :loop="loop"
        :arrows="arrows"
        :autoplay="autoplay ? { delay: autoplay } : false"
      >
        <NuxtLinkLocale
          :to="`/category/${item.slug}`"
          class="group/item block rounded-[20px] bg-white p-5 h-[110px] md:h-[164px] relative overflow-hidden"
        >
          <!-- Image -->
          <h3 class="relative z-20 font-medium md:font-semibold group-hover/item:font-bold group-hover/item:underline  text-sm md:text-base leading-6 text-neutral-900 dark:text-white group-hover/item:text-primary-500 transition-all duration-300">
            {{ item.name[locale] }}
          </h3>
          <div
            :class="[isMobile && 'max-h-[100px] w-auto']"
            class=" w-full h-full flex-center transition-colors  duration-300 absolute bottom-0 right-0 translate-1/4"
          >
            <NuxtImg
              :src="item.image"
              :alt="item.name[locale]"
              :placeholder="placeholderImg"

              class="w-full h-full aspect-square object-contain transform transition-transform duration-500 group-hover/item:scale-110"
              draggable="false"
              preload
              fetchpriority="high"
            />
          </div>

          <!-- Name -->
        </NuxtLinkLocale>
      </UCarousel>

      <!-- Side Shadows (Gradients) -->
    </div>
  </div>
</template>
