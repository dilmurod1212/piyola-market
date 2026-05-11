<script setup lang="ts">
const { t } = useI18n()

type SortOption = 'most_liked' | 'least_liked' | 'popular' | 'newest' | 'oldest'

const props = defineProps<{
  initialValues: { withImages: boolean, selectedOption: SortOption }
  options: { label: string, value: SortOption }[]
}>()
const emits = defineEmits(['close'])

const isOpen = defineModel<boolean>('open', { default: false })
const withImages = defineModel<boolean>('withImages', { default: false })
const selectedOption = defineModel<SortOption>('sort', { default: 'newest' })
const hasFilter = computed(() => selectedOption.value !== 'newest' || withImages.value)

onMounted(() => {
  withImages.value = props.initialValues.withImages
  selectedOption.value = props.initialValues.selectedOption
})
const onSelect = async () => {
  emits('close', { withImages: withImages.value, selectedOption: selectedOption.value })
}

const clearFilter = () => {
  withImages.value = false
  selectedOption.value = 'newest'
  emits('close', { withImages: withImages.value, selectedOption: selectedOption.value })
}
</script>

<template>
  <UDrawer
    v-model:open="isOpen"
  >
    <template #content>
      <UContainer
        class="pb-4 sm:pb-6 min-h-[40dvh] flex flex-col gap-3"
      >
        <!-- Title -->
        <h2 class="text-xl font-semibold my-2">
          {{ t('filters.filter') }}
        </h2>
        <div class="flex-1 space-y-4">
          <USwitch
            v-model="withImages"
            size="xl"
            :label="t('review.with_images')"
          />
          <USeparator />
          <URadioGroup
            v-model="selectedOption"
            color="primary"
            class=""
            variant="card"
            :items="options"
            :ui="{
              item: 'rounded-2xl border-transparent border-2 bg-gray-50 flex-row-reverse justify-between items-center p-4 pl-2',
              fieldset: 'gap-4',
              container: 'pl-2'
            }"
          />
        </div>
        <div class="flex gap-3">
          <AppButton
            :disabled="!hasFilter"
            size="md"
            :label="t('filters.clear')"
            color="gray"
            block
            @click="clearFilter"
          />
          <AppButton
            size="md"
            :label="t('filters.show')"
            block
            @click="onSelect"
          />
        </div>
      </UContainer>
    </template>
  </UDrawer>
</template>
