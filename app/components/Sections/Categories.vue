<script setup lang="ts">
const { locale, t } = useI18n()
const commonStore = useCommonStore()

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <section class="py-6 md:py-10">
    <UContainer>
      <!-- Title -->
      <h2 class="font-bold text-[24px] md:text-[36px] leading-[100%] text-center capitalize mb-4 text-neutral-900 dark:text-white">
        {{ t('main.best_for_categories') }}
      </h2>

      <!-- Loading State -->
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
          :items="commonStore.categories"
          :ui="{
            container: 'gap-[20px]',
            item: 'basis-1/2 md:basis-1/3 lg:basis-1/6',
            prev: 'start-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer',
            next: 'end-4! z-20! bg-neutral-100/80! dark:bg-neutral-800/80! text-neutral-900! dark:text-white! border-none! shadow-lg! opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer'
          }"
          loop
          arrows
          :autoplay="{ delay: 5000 }"
        >
          <NuxtLinkLocale
            :to="`/category/${item.slug}`"
            class="group/item flex flex-col items-center gap-2"
          >
            <!-- Image -->
            <div class="w-[192px] h-[192px] rounded-full overflow-hidden border border-transparent group-hover/item:border-primary-500 transition-colors duration-300">
              <NuxtImg
                :src="item.image"
                :alt="item.name[locale]"
                class="w-full h-full object-cover transform transition-transform duration-500 group-hover/item:scale-110"
                draggable="false"
              />
            </div>

            <!-- Name -->
            <span class="font-semibold text-base leading-6 text-center text-neutral-900 dark:text-white group-hover/item:text-primary-500 transition-colors">
              {{ item.name[locale] }}
            </span>
          </NuxtLinkLocale>
        </UCarousel>

        <!-- Side Shadows (Gradients) -->
        <div
          class="absolute inset-y-0 left-0 w-[50px] md:w-[100px] bg-linear-to-r from-white/95 to-transparent pointer-events-none dark:from-neutral-900/95 z-10"
        />
        <div
          class="absolute inset-y-0 right-0 w-[50px] md:w-[100px] bg-linear-to-l from-white/95 to-transparent pointer-events-none dark:from-neutral-900/95 z-10"
        />
      </div>
    </UContainer>
  </section>
</template>
