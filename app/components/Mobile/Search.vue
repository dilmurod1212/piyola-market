<script setup lang="ts">
import type { IGlobalSearchResult } from '~/types/product.types'
import { ProductService } from '~/services/product.api'

const isOpenSearch = ref(false)
const searchQuery = ref('')
const loading = ref(false)
const results = ref<IGlobalSearchResult | null>(null)

watch(() => isOpenSearch.value, async (val) => {
  if (val) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
}, { flush: 'post' })

const handleSearch = async () => {
  if (!searchQuery.value || searchQuery.value.length < 3) {
    results.value = null
    return
  }

  loading.value = true
  try {
    results.value = await ProductService.search(searchQuery.value)
  } catch (error) {
    console.error('Search failed', error)
    results.value = null
  } finally {
    loading.value = false
  }
}
const close = () => {
  isOpenSearch.value = false
  searchQuery.value = ''
  results.value = null
}

let timeout: ReturnType<typeof setTimeout>
watch(searchQuery, (val) => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    handleSearch()
  }, 300)
})

provide('search', { results, close, searchQuery, loading })
</script>

<template>
  <div
    class="w-full lg:hidden block"
    :class="{ 'fixed inset-0 z-50': isOpenSearch }"
  >
    <div
      class="absolute inset-0 w-full h-screen bg-white scale-y-0 origin-top-right transform transition-all duration-500 "
      :class="{ 'scale-y-100 z-50': isOpenSearch }"
    />
    <div
      class="transition-all duration-500"
      :class="{ 'absolute max-h-[calc(100dvh-90px)] inset-4 md:inset-6 flex flex-col gap-3 z-50': isOpenSearch }"
    >
      <UInput
        v-model="searchQuery"
        size="xl"
        :placeholder="$t('search.search_in_tima')"
        variant="none"
        class="lg:hidden w-full transition-all"
        icon="i-lucide-search"
        :ui="{
          base: 'rounded-[20px] h-[46px] bg-[#F1F2F7] border border-transparent focus:border-gray transition-all'
        }"
        @focus="isOpenSearch = true"
      >
        <template
          v-if="isOpenSearch"
          #trailing
        >
          <UButton
            icon="i-lucide-x"
            variant="ghost"
            class="bg-muted transition-all duration-500 rounded-full"
            @click="close"
          />
        </template>
      </UInput>
      <div
        class="size-full opacity-0 "
        :class="{ 'opacity-100 transition-opacity duration-500 flex-1  min-h-[87dvh]': isOpenSearch }"
      >
        <CommonSearchBody
          v-if="isOpenSearch"
          class="size-full"
        />
      </div>
    </div>
  </div>
</template>
