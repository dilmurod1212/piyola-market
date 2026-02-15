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
    <div class="w-full overflow-hidden rounded-xl">
      <NuxtImg
        :src="image"
        :alt="name"
        class="w-full object-contain bg-gray-50  transition-transform duration-300 group-hover:scale-110"
        loading="lazy"
      />
    </div>
    <h3 class="text-sm md:text-base lg:text-xl text-center md:mt-3 lg:mt-4 font-medium group-hover:font-bold group-hover:underline transition-all duration-200">
      {{ name }}
    </h3>
  </NuxtLinkLocale>
</template>
