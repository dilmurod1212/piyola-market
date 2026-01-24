<script setup lang="ts">
const { locale, t } = useI18n()
const commonStore = useCommonStore()

onMounted(() => {
  commonStore.fetchCategories()
})
</script>

<template>
  <section class="py-4 md:py-6 bg-white rounded-2xl my-2">
    <UContainer>
      <h2 class="md:text-center font-bold text-xl md:text-4xl leading-[100%]  capitalize mb-3 md:mb-5 text-neutral-900 dark:text-white">
        {{ t('main.best_for_categories') }}
      </h2>
    </UContainer>

    <HomeCategoriesCarousel
      :loop="false"
      :arrows="false"
      :gradient="false"
      image-class="w-auto h-auto "
      :ui="{
        container: 'px-4 sm:px-6 gap-3',
        viewport: 'px-4',
        item: 'basis-[32%] sm:basis-[28%] md:sm:basis-[23%] ps:0 p-0'

      }"
      :autoplay="false"
      :options="{
        align: 'start',
        containScroll: false,
        dragFree: true
      }"
    />
  </section>
</template>
