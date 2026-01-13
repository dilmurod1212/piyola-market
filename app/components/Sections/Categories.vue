<script setup lang="ts">
const { locale } = useI18n()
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
        Best for your categories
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
        class="flex items-center justify-center gap-[20px]"
      >
        <NuxtLinkLocale
          v-for="category in commonStore.categories"
          :key="category.id"
          :to="`/products?category=${category.slug}`"
          class="group flex flex-col items-center gap-2"
        >
          <!-- Image -->
          <div class="w-[192px] h-[192px] rounded-full overflow-hidden border border-transparent group-hover:border-primary-500 transition-colors duration-300">
            <NuxtImg
              :src="category.image"
              :alt="category.name[locale]"
              class="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-110"
              draggable="false"
            />
          </div>

          <!-- Name -->
          <span class="font-semibold text-base leading-6 text-center text-neutral-900 dark:text-white group-hover:text-primary-500 transition-colors">
            {{ category.name[locale] }}
          </span>
        </NuxtLinkLocale>
      </div>
    </UContainer>
  </section>
</template>
