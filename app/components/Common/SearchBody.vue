<script setup lang="ts">
import type { IGlobalSearchItem, IGlobalSearchResult } from '~/types/product.types'

const { locale } = useI18n()
const router = useRouter()
const localePath = useLocalePath()

const { results, close, searchQuery, loading } = inject('search', {
  results: ref<IGlobalSearchResult | null>(null),
  close: () => {},
  searchQuery: ref(''),
  loading: ref(false)
})

const goToItem = (item: IGlobalSearchItem) => {
  if (item.type === 'product') {
    if (item.slug) router.push(localePath(`/products/${item.slug}`))
  } else if (item.type === 'category') {
    if (item.parent_slug && item.slug) router.push(localePath(`/category/${item.parent_slug}/${item.slug}`))
    if (!item.parent_slug && item.slug) router.push(localePath(`/category/${item.slug}`))
  }
  close()
}
const hasResults = computed(() => {
  if (!results.value) return false
  return (
    results.value.categories?.length > 0
    || results.value.brands?.length > 0
    || results.value.products?.length > 0
  )
})
</script>

<template>
  <div class="flex-1 overflow-y-auto custom-scrollbar rounded-3xl shadow-sm bg-white">
    <div
      v-if="searchQuery.length >= 3"
      class="size-full  dark:bg-neutral-900  p-4  "
    >
      <!-- Loading -->
      <div
        v-if="loading"
        class="flex justify-center items-center py-8 size-full"
      >
        <UIcon
          name="i-heroicons-arrow-path"
          class="w-8 h-8 animate-spin text-neutral-400"
        />
      </div>

      <!-- No Results -->
      <div
        v-else-if="!hasResults && results"
        class="text-center py-8 text-neutral-500 size-full flex justify-center items-center"
      >
        {{ $t('search.no_results') }}
      </div>

      <!-- Grouped Results -->
      <div
        v-else-if="results"
        class="space-y-6"
      >
        <!-- Categories -->
        <div v-if="results.categories?.length">
          <h3 class="text-sm font-bold text-neutral-900 dark:text-white mb-3 capitalize">
            {{ $t('search.categories') }}
          </h3>
          <div class="space-y-2">
            <div
              v-for="item in results.categories"
              :key="item.id"
              class="flex items-center gap-3 p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl cursor-pointer transition-colors group"
              @click="goToItem(item)"
            >
              <div class="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                <img
                  v-if="item.image"
                  :src="item.image"
                  class="w-full h-full object-cover"
                >
                <div
                  v-else
                  class="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400"
                >
                  <UIcon name="i-heroicons-photo" />
                </div>
              </div>
              <div class="flex-1">
                <h4 class="text-sm font-medium text-neutral-900 dark:text-white line-clamp-2 leading-tight group-hover:text-primary-500 transition-colors">
                  {{ item.name[locale] }}
                </h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Brands -->
        <div v-if="results.brands?.length">
          <h3 class="text-sm font-bold text-neutral-900 dark:text-white mb-3 capitalize">
            {{ $t('search.brands') }}
          </h3>
          <div class="space-y-2">
            <div
              v-for="item in results.brands"
              :key="item.id"
              class="flex items-center gap-3 p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl cursor-pointer transition-colors group"
              @click="goToItem(item)"
            >
              <div class="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                <img
                  v-if="item.image"
                  :src="item.image"
                  class="w-full h-full object-contain p-1"
                >
                <div
                  v-else
                  class="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400"
                >
                  <UIcon name="i-heroicons-photo" />
                </div>
              </div>
              <div class="flex-1">
                <h4 class="text-sm font-medium text-neutral-900 dark:text-white line-clamp-2 leading-tight group-hover:text-primary-500 transition-colors">
                  {{ item.name[locale] }}
                </h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Products -->
        <div v-if="results.products?.length">
          <h3 class="text-sm font-bold text-neutral-900 dark:text-white mb-3 capitalize">
            {{ $t('search.products') }}
          </h3>
          <div class="space-y-2">
            <div
              v-for="item in results.products"
              :key="item.id"
              class="flex items-center gap-3 p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl cursor-pointer transition-colors group"
              @click="goToItem(item)"
            >
              <div class="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                <img
                  v-if="item.image"
                  :src="item.image"
                  class="w-full h-full object-cover"
                >
                <div
                  v-else
                  class="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400"
                >
                  <UIcon name="i-heroicons-photo" />
                </div>
              </div>
              <div class="flex-1">
                <h4 class="text-sm font-medium text-neutral-900 dark:text-white line-clamp-2 leading-tight group-hover:text-primary-500 transition-colors">
                  {{ item.name[locale] }}
                </h4>
                <p
                  v-if="item.price"
                  class="text-xs font-bold text-neutral-900 dark:text-white mt-1"
                >
                  {{ Number(item.price).toLocaleString('uz-UZ') }} so'm
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div
      v-else
      class="size-full flex justify-center items-center py-6"
    >
      {{ $t('search.type_something') }}
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #e5e5e5;
  border-radius: 20px;
}
</style>
