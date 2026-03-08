<!-- components/AppImg.vue -->
<template>
  <NuxtImg
    v-bind="$attrs"
    :src="imgSrc"
    :class="[{ 'border border-secondary-300': isError }]"
    @error="onError"
  />
</template>

<script setup lang="ts">
const props = defineProps<{ src?: string | null }>()
const FALLBACK = placeholderImg
const imgSrc = ref(props.src || FALLBACK)
const isError = ref(false)

watch(() => props.src, (val) => { imgSrc.value = val || FALLBACK })

const onError = () => {
  isError.value = true
  imgSrc.value = FALLBACK
}
</script>
