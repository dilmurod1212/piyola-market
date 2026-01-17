<script setup lang="ts">
const router = useRouter()
defineProps<{
  items: {
    label: string
    to?: string
    icon?: string
  }[]
}>()
</script>

<template>
  <div class="flex items-center gap-2">
    <UButton
      variant="link"
      @click="router.push('/')"
    >
      <i class="icon-up-arrow text-xl -rotate-[135deg]" />
    </UButton>
    <UBreadcrumb
      v-bind="$attrs"
      :items="items"
      :ui="{
        list: 'gap-2',
        item: 'text-[#8F8FA1] text-sm',
        link: 'text-[#8F8FA1] text-sm'
      }"
    >
      <template #separator>
        <span class="text-[#8F8FA1] text-xs">
          /
        </span>
      </template>
    </UBreadcrumb>
  </div>
</template>
