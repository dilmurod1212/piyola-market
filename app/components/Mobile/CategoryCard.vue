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
    <h3 class="text-sm md:text-base lg:text-xl mt-0.5 text-center md:p-4 lg:p-6 font-medium ">
      {{ name }}
    </h3>
  </NuxtLinkLocale>
</template>
