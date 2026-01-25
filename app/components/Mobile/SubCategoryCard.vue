<script setup lang="ts">
interface Props {
  name: string
  image: string
  slug: string
  subSlug: string
}

defineProps<Props>()
</script>

<template>
  <NuxtLinkLocale
    :to="`/category/${slug}/${subSlug}`"
    class="flex items-center gap-3 rounded-xl hover:bg-gray-50 transition-colors duration-300 overflow-hidden"
  >
    <!-- Image -->
    <div class="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-neutral-100 dark:bg-neutral-800">
      <NuxtImg
        :src="image"
        :alt="name"
        class="w-full h-full object-cover"
        loading="lazy"
      />
    </div>

    <!-- Name -->
    <span class="text-base font-medium text-neutral-900 dark:text-white">
      {{ name }}
    </span>
  </NuxtLinkLocale>
</template>
