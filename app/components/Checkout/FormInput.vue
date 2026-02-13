<script setup lang="ts">
defineProps<{
  label?: string
  name?: string
  placeholder?: string
  wrapperClass?: string
  slotName?: string
}>()
const value = defineModel()
</script>

<template>
  <UFormField
    v-bind="{ name, label }"
    :ui="{ label: 'text-base' }"
    :class="wrapperClass"
  >
    <UInput
      v-bind="$attrs"
      v-model="value"
      class="w-full"
      variant="none"
      :placeholder="placeholder || label"
      :ui="{ base: 'text-base rounded-2xl max-md:h-12 p-3 md:p-4 md:py-3.5 bg-gray-50 border border-transparent focus:border-gray transition-all' }"
    >
      <slot :name="slotName" />
    </UInput>
  </UFormField>
</template>
