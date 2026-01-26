<script setup lang="ts">
defineProps<{
  description: string
}>()

const emit = defineEmits<{
  (e: 'read-more'): void
}>()

const { t } = useI18n()
</script>

<template>
  <UContainer class="bg-white rounded-2xl py-4 ">
    <!-- Title -->
    <h3 class="text-lg font-semibold mb-2">
      {{ t('product.specifications') }}
    </h3>

    <!-- Description -->
    <p
      class="text-sm font-normal text-gray line-clamp-3 leading-relaxed mb-2"
      v-html="cleanHTMLContent(description)"
    />

    <!-- Read More -->
    <button
      class="inline-flex items-center gap-1 text-sm font-medium text-neutral-900"
      @click="emit('read-more')"
    >
      {{ t('common.read_more') }}
      <UIcon
        name="i-heroicons-chevron-right"
        class="w-4 h-4"
      />
    </button>
  </UContainer>
</template>
