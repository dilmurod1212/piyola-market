<script setup lang="ts">
import { ProductService } from '~/services/product.api'
import type { IGlobalSearchResult } from '~/types/product.types'
import { onClickOutside } from '@vueuse/core'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const searchQuery = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const searchContainer = ref<HTMLDivElement | null>(null)
const loading = ref(false)
const results = ref<IGlobalSearchResult | null>(null)

const isOpen = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val)
})

const close = () => {
  isOpen.value = false
  searchQuery.value = ''
  results.value = null
}

onClickOutside(searchContainer, () => {
  if (isOpen.value) close()
})

// Search Logic
const handleSearch = async () => {
  if (!searchQuery.value || searchQuery.value.length < 3) {
    results.value = null
    return
  }

  loading.value = true
  try {
    const res = await ProductService.search(searchQuery.value)
    results.value = res
  } catch (error) {
    console.error('Search failed', error)
    results.value = null
  } finally {
    loading.value = false
  }
}

// Debounce search
let timeout: ReturnType<typeof setTimeout>
watch(searchQuery, (val) => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    handleSearch()
  }, 300)
})

const onEsc = (e: KeyboardEvent) => {
  if (e.key === 'Escape') close()
}

watch(isOpen, async (val) => {
  if (val) {
    await nextTick()
    searchInput.value?.focus()
    document.body.style.overflow = 'hidden'

    window.addEventListener('keydown', onEsc)
  } else {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onEsc)
  }
})
provide('search', { results, close, searchQuery, loading })
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-xs"
    >
      <div
        ref="searchContainer"
        class="w-full max-w-md flex flex-col gap-2 max-h-[80vh] "
      >
        <!-- Header / Input -->
        <div class="p-4 bg-white dark:bg-neutral-900 rounded-3xl shadow-sm flex items-center gap-3">
          <UIcon
            name="i-heroicons-magnifying-glass"
            class="w-6 h-6 text-neutral-400"
          />
          <input
            ref="searchInput"
            v-model="searchQuery"
            type="text"
            :placeholder="$t('search.placeholder')"
            class="flex-1 bg-transparent border-none outline-none text-lg text-neutral-900 dark:text-white placeholder-neutral-400"
          >
          <UButton
            icon="i-heroicons-x-mark"
            color="neutral"
            variant="ghost"
            class="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-full"
            @click="close"
          />
        </div>

        <!-- Body -->
        <CommonSearchBody />
      </div>
    </div>
  </Transition>
</template>
