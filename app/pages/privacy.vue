<script setup lang="ts">
const { t, tm, rt } = useI18n()

// Get translations for the privacy sections
const sections = tm('privacy.sections') as Array<{
  title: string
  content: string
}>

useHead({
  title: t('privacy.title'),
  meta: [
    {
      name: 'description',
      content: t('main.description')
    }
  ]
})
</script>

<template>
  <div class="py-10 md:py-20">
    <UContainer>
      <div class="max-w-3xl mx-auto">
        <h1 class="text-3xl md:text-4xl font-bold mb-4">
          {{ t("privacy.title") }}
        </h1>
        <p class="text-neutral-500 mb-10">
          {{ t("privacy.last_updated") }}
        </p>

        <div class="space-y-10">
          <section
            v-for="(section, index) in sections"
            :key="index"
          >
            <h2 class="text-xl font-semibold mb-4">
              {{ rt(section.title) }}
            </h2>
            <p class="text-neutral-600 leading-relaxed">
              {{ rt(section.content) }}
            </p>
          </section>
        </div>
      </div>
    </UContainer>
  </div>
</template>

<style scoped></style>
