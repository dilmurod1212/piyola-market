<script setup lang="ts">
const { t } = useI18n()
const commonStore = useCommonStore()

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <section class="py-6 md:py-10">
    <UContainer>
      <h2
        v-if="commonStore.categories.length"
        class="font-bold text-[24px] md:text-[36px] text-primary leading-[100%] capitalize mb-4"
      >
        {{ t('footer.catalogsTitle') }}
      </h2>

      <HomeCategoriesCarousel />
    </UContainer>
  </section>
</template>
