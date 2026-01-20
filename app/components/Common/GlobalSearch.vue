<script setup lang="ts">
import { ProductService } from '~/services/product.api'
import type { IGlobalSearchItem, IGlobalSearchResult } from '~/types/product.types'
import { onClickOutside } from '@vueuse/core'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const { locale } = useI18n()
const router = useRouter()
const localePath = useLocalePath()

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

const hasResults = computed(() => {
  if (!results.value) return false
  return (
    results.value.categories?.length > 0
    || results.value.brands?.length > 0
    || results.value.products?.length > 0
  )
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

const goToItem = (item: IGlobalSearchItem) => {
  if (item.type === 'product') {
    if (item.slug) router.push(localePath(`/products/${item.slug}`))
  } else if (item.type === 'category') {
    if (item.parent_slug && item.slug) router.push(localePath(`/category/${item.parent_slug}/${item.slug}`))
    if (!item.parent_slug && item.slug) router.push(localePath(`/category/${item.slug}`))
  }
  close()
}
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
      class="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-xs"
    >
      <div
        ref="searchContainer"
        class="w-full max-w-md flex flex-col gap-2 max-h-[80vh]"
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
            placeholder="Mahsulotni izlash..."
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
        <div
          v-if="searchQuery.length >= 3"
          class="flex-1 bg-white dark:bg-neutral-900 overflow-y-auto p-4 custom-scrollbar rounded-3xl shadow-sm"
        >
          <!-- Loading -->
          <div
            v-if="loading"
            class="flex justify-center py-8"
          >
            <UIcon
              name="i-heroicons-arrow-path"
              class="w-8 h-8 animate-spin text-neutral-400"
            />
          </div>

          <!-- No Results -->
          <div
            v-else-if="!hasResults && results"
            class="text-center py-8 text-neutral-500"
          >
            Hech narsa topilmadi
          </div>

          <!-- Grouped Results -->
          <div
            v-else-if="results"
            class="space-y-6"
          >
            <!-- Categories -->
            <div v-if="results.categories?.length">
              <h3 class="text-sm font-bold text-neutral-900 dark:text-white mb-3 capitalize">
                {{ locale === 'en' ? 'Categories' : (locale === 'ru' ? 'Категории' : 'Kategoriyalar') }}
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
                {{ locale === 'en' ? 'Brands' : (locale === 'ru' ? 'Бренды' : 'Brendlar') }}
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
                {{ locale === 'en' ? 'Products' : (locale === 'ru' ? 'Товары' : 'Mahsulotlar') }}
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
      </div>
    </div>
  </Transition>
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
