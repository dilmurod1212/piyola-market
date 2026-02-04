<script setup lang="ts">
const props = defineProps<{
  categories: any[]
  categoryId: number | null
  isMobile: boolean
  locale: string
}>()

const emit = defineEmits<{
  'select': [slug: string]
  'open-mobile': []
}>()

const { t } = useI18n()

const isActive = computed(() => !!props.categoryId)
const buttonClass = computed(() =>
  isActive.value
    ? 'bg-[#010101] text-white hover:bg-neutral-900'
    : 'text-[#010101] dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700'
)
</script>

<template>
  <!-- Desktop -->
  <UPopover
    v-if="!isMobile"
    :ui="{ content: 'rounded-[16px]' }"
  >
    <UButton
      :label="t('filters.clothes_type')"
      trailing-icon="i-heroicons-chevron-down-20-solid"
      class="rounded-[12px] px-4 py-2 text-base leading-6 font-medium border-none shadow-none"
      :class="buttonClass"
    />
    <template #content>
      <div class="p-4 w-64 max-h-80 overflow-y-auto">
        <div class="space-y-1">
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="block w-full text-left text-base leading-6 py-1 px-2 rounded hover:bg-neutral-100 transition-colors text-[#010101]"
            :class="{ 'font-bold': categoryId === cat.id }"
            @click="emit('select', cat.slug)"
          >
            {{ cat.name[locale] }}
          </button>
        </div>
      </div>
    </template>
  </UPopover>

  <!-- Mobile -->
  <UButton
    v-else
    :label="t('filters.clothes_type')"
    trailing-icon="i-heroicons-chevron-down-20-solid"
    class="rounded-[12px] px-4 py-1 text-base leading-6 font-medium border-none shadow-none"
    :class="buttonClass"
    @click="emit('open-mobile')"
  />
</template>
