<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'

defineProps<{
  description?: string
  shortDescription?: string
  title?: string
}>()

const emit = defineEmits<{
  (e: 'read-more'): void
}>()

const { t } = useI18n()

const descriptionRef = ref<HTMLElement | null>(null)
const shortDescriptionRef = ref<HTMLElement | null>(null)
const isOverflowing = ref(false)

const checkOverflow = () => {
  const el = descriptionRef.value || shortDescriptionRef.value
  if (el) {
    isOverflowing.value = el.scrollHeight > el.clientHeight
  }
}

onMounted(() => {
  nextTick(() => {
    checkOverflow()
  })
})
</script>

<template>
  <UContainer class="bg-white rounded-2xl py-4">
    <h3 class="text-lg font-semibold mb-2">
      {{ title || t('product.specifications') }}
    </h3>

    <div
      v-if="description"
      ref="descriptionRef"
      class="text-sm font-normal text-gray line-clamp-3 leading-relaxed mb-2"
      v-html="cleanHTMLContent(description)"
    />
    <div
      v-if="shortDescription"
      ref="shortDescriptionRef"
      class="text-sm font-normal text-gray line-clamp-3 leading-relaxed mb-2"
      v-html="cleanHTMLContent(shortDescription)"
    />

    <button
      v-if="isOverflowing"
      name="read_more"
      aria-label="read_more"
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
