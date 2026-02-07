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
    <div class="">
      <NuxtImg
        :src="image"
        :alt="name"
        class="size-full object-contain bg-gray-50 rounded-xl transition-transform duration-300 group-hover:scale-110"
        loading="lazy"
      />
      <h3 class="text-sm md:text-base lg:text-xl mt-0.5 text-center md:p-4 lg:p-6 font-medium ">
        {{ name }}
      </h3>
    </div>
  </NuxtLinkLocale>
</template>
