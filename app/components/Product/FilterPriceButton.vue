<script setup lang="ts">
import useFilterStore from '~/stores/filter'
import { useDevice } from '#imports'

interface IPrice {
  min_price: string | undefined
  max_price: string | undefined
}

const filterStore = useFilterStore()
const { state } = storeToRefs(filterStore)

const emit = defineEmits<{
  'open-mobile': []
}>()

const { t } = useI18n()
const { isMobile } = useDevice()

const isOpen = ref<boolean>(false)
const filterData = reactive<IPrice>({
  min_price: undefined,
  max_price: undefined
})

const isActive = computed(() => state.value.max_price || state.value.min_price)
watch(() => isOpen.value, (value) => {
  if (value) {
    filterData.max_price = filterStore.state.max_price
    filterData.min_price = filterStore.state.min_price
  }
})

function handleApply(close: () => void) {
  filterStore.state.max_price = filterData.max_price
  filterStore.state.min_price = filterData.min_price
  close()
}
</script>

<template>
  <UPopover
    v-if="!isMobile"
    v-model:open="isOpen"
    :ui="{ content: 'rounded-[16px]' }"
  >
    <UButton
      :label="t('filters.price')"
      trailing-icon="i-heroicons-chevron-down-20-solid"
      class="rounded-[12px] px-4 py-2 text-base leading-6 font-medium border-none shadow-none"
      :variant="isActive ? 'solid' : 'soft'"
      :class="{ 'bg-secondary-300!': !isActive }"
    />
    <template #content="{ close }">
      <div class="p-4 w-72">
        <div class="flex items-center gap-2 mb-4">
          <UInput
            v-model="filterData.min_price"
            v-maska="{ number: 'integer' }"
            :placeholder="t('filters.min')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
          />
          <span class="text-neutral-400">-</span>
          <UInput
            v-model="filterData.max_price"
            v-maska="{ number: 'integer' }"
            :placeholder="t('filters.max')"
            size="md"
            :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
          />
        </div>
        <UButton
          block
          :label="t('filters.apply')"
          class="rounded-xl"
          @click="handleApply(close)"
        />
      </div>
    </template>
  </UPopover>

  <!-- Mobile -->
  <UButton
    v-else
    :label="t('filters.price')"
    trailing-icon="i-heroicons-chevron-down-20-solid"
    class="rounded-[12px] px-4 py-1 text-base leading-6 font-medium border-none shadow-none"
    :variant="isActive ? 'solid' : 'soft'"
    :class="{ 'bg-secondary-300!': !isActive }"
    @click="emit('open-mobile')"
  />
</template>
