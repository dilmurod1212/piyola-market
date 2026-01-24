<script setup lang="ts">
const { locale } = useI18n()

const commonStore = useCommonStore()

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <div class="bg-white min-h-[calc(100dvh-145px)] md:min-h-screen rounded-t-2xl mt-2">
    <UContainer class="p-4 grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4 lg:gap-6  size-full">
      <template v-if="commonStore.categoriesLoading">
        <USkeleton
          v-for="item in 12"
          :key="`category-skeleton-${item}`"
          class="rounded-xl w-full h-[175px]"
        />
      </template>
      <template v-else>
        <MobileCategoryCard
          v-for="category in commonStore.categories"
          :key="category.id"
          :name="category.name[locale]"
          :image="category.image"
          :slug="category.slug"
        />
      </template>
    </UContainer>
  </div>
</template>
