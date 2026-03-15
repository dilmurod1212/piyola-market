<script setup lang="ts">
import type { IGlobalSearchResult } from '~/types/product.types'
import { ProductService } from '~/services/product.api'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

const breakpoints = useBreakpoints(breakpointsTailwind)
const isSmaller = breakpoints.smallerOrEqual('md')
const { t } = useI18n()
const isOpenSearch = ref(false)
const searchQuery = ref('')
const loading = ref(false)
const results = ref<IGlobalSearchResult | null>(null)

watch(() => isOpenSearch.value, async (val) => {
  if (val) {
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onEsc)
  } else {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onEsc)
  }
}, { flush: 'post' })

watch(() => isSmaller.value, (val) => {
  if (!val) close()
})

const onEsc = (e: KeyboardEvent) => {
  if (e.key === 'Escape') close()
}

const handleSearch = async () => {
  if (!searchQuery.value || searchQuery.value.length < 3) {
    results.value = null
    return
  }

  loading.value = true
  try {
    results.value = await ProductService.search(searchQuery.value)
  } catch (error) {
    results.value = null
  } finally {
    loading.value = false
  }
}
const close = () => {
  isOpenSearch.value = false
  searchQuery.value = ''
  results.value = null
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onEsc)
}

let timeout: ReturnType<typeof setTimeout>
watch(searchQuery, () => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    handleSearch()
  }, 300)
})

provide('search', { results, close, searchQuery, loading })
</script>

<template>
  <div>
    <AppGlassCard
      :show-bg="false"
      class="h-12 rounded-[20px] text-gray bg-secondary-300! flex-center cursor-pointer gap-3"
      @click="isOpenSearch = true"
    >
      <UIcon
        name="i-lucide-search"
        class="text-xl"
      />
      <span>
        {{ t('search.search_in_tima') }}
      </span>
    </AppGlassCard>
    <Transition name="search-overlay">
      <div
        v-if="isOpenSearch"
        class="flex flex-col gap-2 fixed inset-0 z-[100] h-dvh size-full bg-gray-50"
      >
        <UContainer class="flex-y-center gap-4 py-3 bg-white rounded-b-2xl search-content">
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
          class="flex-1  py-3 overflow-y-auto bg-white rounded-t-2xl search-content"
        >
          <CommonSearchBody
            class="size-full"
            @close="close"
          />
        </UContainer>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.search-overlay-enter-active {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
  opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.search-overlay-leave-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 1, 1),
  opacity 0.3s cubic-bezier(0.4, 0, 1, 1);
}

.search-overlay-enter-from,
.search-overlay-leave-to {
  opacity: 0;
  transform: scaleY(0);
  transform-origin: top right;
}

.search-overlay-enter-to,
.search-overlay-leave-from {
  opacity: 1;
  transform: scaleY(1);
  transform-origin: top right;
}

/* Content fade */
.search-overlay-enter-active .search-content {
  transition: opacity 0.3s 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}

.search-overlay-leave-active .search-content {
  transition: opacity 0.15s cubic-bezier(0.4, 0, 1, 1);
}

.search-overlay-enter-from .search-content,
.search-overlay-leave-to .search-content {
  opacity: 0;
}
</style>
