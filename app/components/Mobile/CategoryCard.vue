<script setup lang="ts">
interface Props {
  name: string
  image: string
  slug: string
}

defineProps<Props>()

const localePath = useLocalePath()
</script>

<template>
  <NuxtLinkLocale
    :to="localePath(`/category/${slug}`)"
    class="group block"
  >
    <div class="bg-muted rounded-xl  transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]">
      <!-- Title -->
      <h3 class="text-sm md:text-base lg:text-xl p-2 md:p-4 lg:p-6 font-semibold text-neutral-900 ">
        {{ name }}
      </h3>

      <!-- Image -->
      <div class="flex justify-end items-end pr-2 pb-2 mt-6">
        <NuxtImg
          :src="image"
          :alt="name"
          class="w-4/5 h-4/5 rounded-lg object-contain transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />
      </div>
    </div>
  </NuxtLinkLocale>
</template>
