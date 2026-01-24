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
      <HomeCategoriesCarousel />
    </UContainer>
  </section>
</template>
