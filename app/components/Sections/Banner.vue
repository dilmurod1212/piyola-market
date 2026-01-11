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
  <section class="py-6">
    <UContainer>
      <component
        :is="link ? 'NuxtLink' : 'div'"
        :to="link"
        class="block relative w-full h-[180px] md:h-[273px] rounded-[30px] overflow-hidden group"
      >
        <img
          :src="image"
          :alt="alt"
          class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          draggable="false"
        >
      </component>
    </UContainer>
  </section>
</template>