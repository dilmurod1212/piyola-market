<script setup lang="ts">
interface Props {
  image: string
  link?: string
  alt?: string
}

withDefaults(defineProps<Props>(), {
  alt: 'Banner'
})
</script>

<template>
  <section class="bg-white py-4 sm:py-6">
    <UContainer>
      <component
        :is="link ? 'NuxtLink' : 'div'"
        :to="link"
        class="block relative w-full rounded-2xl md:rounded-[30px] overflow-hidden group"
      >
        <img
          :src="image"
          :alt="alt"
          class="w-full transition-transform duration-700 group-hover:scale-105"
          draggable="false"
        >
      </component>
    </UContainer>
  </section>
</template>
