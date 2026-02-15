<script setup lang="ts">
const { locale } = useI18n()

const commonStore = useCommonStore()

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <div class="bg-white min-h-[calc(100dvh-152px)] md:min-h-dvh rounded-t-2xl mt-2">
    <UContainer class="p-4 md:p-6 grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 gap-y-3 md:gap-4 lg:gap-6 size-full">
      <template v-if="commonStore.categoriesLoading">
        <div
          v-for="item in 9"
          :key="`category-skeleton-${item}`"
        >
          <USkeleton
            class="rounded-xl w-full aspect-square"
          />
          <USkeleton
            class="rounded-xl h-4 w-3/4 mx-auto mt-1"
          />
        </div>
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
