<script setup lang="ts">
const { t, tm, rt } = useI18n()

const questions = tm('faq.questions') as Array<{ q: string, a: string }>

const items = questions.map((item, index) => ({
  label: rt(item.q),
  content: rt(item.a),
  defaultOpen: index === 0
}))

useHead({
  title: t('faq.title')
})
</script>

<template>
  <div class="py-10 md:py-20">
    <UContainer>
      <div class="max-w-3xl mx-auto">
        <h1 class="text-3xl md:text-4xl font-bold mb-10 text-center">
          {{ t("faq.title") }}
        </h1>

        <UAccordion
          :items="items"
          class="space-y-4"
        />
      </div>
    </UContainer>
  </div>
</template>
