<script setup lang="ts">
import type { IGlobalSearchResult } from '~/types/product.types'
import { ProductService } from '~/services/product.api'

const { t } = useI18n()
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
  <div>
    <div
      class="h-12 rounded-[20px] bg-gray-50 text-gray flex-center cursor-pointer gap-3"
      @click="isOpenSearch = true"
    >
      <UIcon
        name="i-lucide-search"
        class="text-xl"
      />
      <span>
        {{ t('search.search_in_tima') }}
      </span>
    </div>
    <Transition name="search-overlay">
      <div
        v-if="isOpenSearch"
        class="flex flex-col gap-2 fixed inset-0 z-50 h-dvh size-full bg-gray-50"
      >
        <UContainer class="flex-y-center gap-4 py-3 bg-white rounded-b-2xl">
          <div class="flex-1">
            <UInput
              v-model="searchQuery"
              autofocus
              size="xl"
              :placeholder="$t('search.search_in_tima')"
              variant="none"
              class="lg:hidden w-full transition-all"
              :icon="'i-lucide-search'"
              :ui="{
                base: ' rounded-[20px] h-[46px] bg-[#F1F2F7] border border-transparent focus:border-gray transition-all'
              }"
              @focus="isOpenSearch = true"
            />
          </div>
          <div
            class="cursor-pointer"
            @click="close"
          >
            <p>
              {{ t('common.cancel') }}
            </p>
          </div>
        </UContainer>
        <UContainer
          class="flex-1  py-3 overflow-y-auto bg-white rounded-t-2xl"
        >
          <CommonSearchBody
            class="size-full"
          />
        </UContainer>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.search-overlay-enter-active {
  animation: search-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.search-overlay-leave-active {
  animation: search-out 0.2s cubic-bezier(0.4, 0, 0.7, 0.2) forwards;
}

@keyframes search-in {
  0% {
    opacity: 0;
    transform: scale(0.96) translateY(-12px);
    filter: blur(8px);
  }
  40% {
    opacity: 1;
    filter: blur(2px);
  }
  70% {
    transform: scale(1.005) translateY(1px);
    filter: blur(0);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
    filter: blur(0);
  }
}

@keyframes search-out {
  0% {
    opacity: 1;
    transform: scale(1) translateY(0);
    filter: blur(0);
  }
  100% {
    opacity: 0;
    transform: scale(0.97) translateY(-8px);
    filter: blur(6px);
  }
}
</style>
