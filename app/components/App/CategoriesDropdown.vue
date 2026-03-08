<script setup lang="ts">
interface SubCategory {
  id: number | string
  name: string
  image?: string
  slug?: string
}

interface Category {
  id: number | string
  name: string
  image?: string
  slug?: string
  children?: SubCategory[]
}

const { locale } = useI18n()
const commonStore = useCommonStore()

const { categories, categoriesLoading } = storeToRefs(commonStore)
const isOpen = defineModel<boolean>('open', { default: false })

const hoveredCategory = ref<Category | null>(null)

const hasSubcategories = computed(() => {
  return hoveredCategory.value?.children && hoveredCategory.value.children.length > 0
})

watch(() => isOpen.value, async (value: boolean) => {
  if (value) {
    await commonStore.fetchCategories()
    document.addEventListener('keydown', handleEscape)
  } else {
    document.removeEventListener('keydown', handleEscape)
  }
})
function handleEscape(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}
function onCategoryHover(category: Category) {
  hoveredCategory.value = category
}

function onCategoryClick(category: Category) {
  if (!category.children?.length) {
    // Navigate to category page if no subcategories
    navigateTo(`/category/${category.slug || category.id}`)
    isOpen.value = false
  }
}

function onSubCategoryClick(sub: SubCategory) {
  if (hoveredCategory.value)
    navigateTo(`/category/${hoveredCategory.value.slug}/${sub.slug}`)

  isOpen.value = false
}

function close() {
  isOpen.value = false
  hoveredCategory.value = null
}
</script>

<template>
  <!-- Backdrop -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 bg-primary/50 backdrop-blur-sm z-40"
        @click="close"
      />
    </Transition>

    <Transition name="slide">
      <div
        v-if="isOpen"
        class="fixed top-16 left-2.5 bottom-6 z-50 flex rounded-2xl overflow-hidden"
      >
        <!-- Categories Panel -->
        <div
          class="
            relative bg-white
            w-[300px] h-full
            shadow-2xl
            flex flex-col
            border-r border-gray-100
          "
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100 ">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ $t('footer.catalogsTitle') }}
            </h2>
            <button
              name="close button"
              aria-label="close button"
              class="
                w-8 h-8 flex items-center justify-center
                rounded-full
                hover:bg-gray-100 dark:hover:bg-gray-800
                transition-colors duration-200
                text-gray-500 dark:text-gray-400
              "
              @click="close"
            >
              <UIcon
                name="i-heroicons-x-mark"
                class="w-5 h-5"
              />
            </button>
          </div>

          <!-- Categories List -->
          <div
            v-if="categoriesLoading"
            class="size-full flex-center"
          >
            <UIcon
              name="i-heroicons-arrow-path"
              class="w-8 h-8 animate-spin"
            />
          </div>
          <div
            v-else
            class="flex-1 overflow-y-auto py-2"
          >
            <button
              v-for="category in categories"
              :key="category.id"
              name="button"
              aria-label="button label"
              class="
                w-full flex items-center gap-3 px-5 py-3
                transition-colors duration-200
                hover:bg-gray-50 dark:hover:bg-gray-800/60
                text-left
              "
              :class="{
                'bg-gray-50 dark:bg-gray-800/60': hoveredCategory?.id === category.id
              }"
              @mouseenter="onCategoryHover(category)"
              @click="onCategoryClick(category)"
            >
              <!-- Category Image -->
              <div class="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                <img
                  v-if="category.image"
                  :src="category.image"
                  :alt="category.name[locale]"
                  class="w-full h-full object-cover"
                >
                <div
                  v-else
                  class="w-full h-full flex items-center justify-center"
                >
                  <UIcon
                    name="i-heroicons-photo"
                    class="w-5 h-5 text-gray-400"
                  />
                </div>
              </div>

              <!-- Category Name -->
              <span class="flex-1 text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
                {{ category.name[locale] }}
              </span>

              <!-- Chevron if has children -->
              <UIcon
                v-if="category.children?.length"
                name="i-heroicons-chevron-right-20-solid"
                class="w-4 h-4 text-gray-400 flex-shrink-0"
              />
            </button>
          </div>
        </div>

        <!-- Sub-categories Panel -->
        <Transition name="subcategory-slide">
          <div
            v-if="hasSubcategories"
            class="
              bg-white
              w-[280px] h-full
              shadow-2xl
              flex flex-col
              border-r border-gray-100
            "
          >
            <!-- Sub-category Header -->
            <div class="flex items-center px-5 py-4 border-b border-gray-100 ">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {{ hoveredCategory?.name[locale] }}
              </h3>
            </div>

            <!-- Sub-categories List -->
            <div class="flex-1 overflow-y-auto py-2">
              <button
                v-for="sub in hoveredCategory?.children"
                :key="sub.id"
                name="Category button"
                aria-label="Category button"
                class="
                  w-full flex items-center gap-3 px-5 py-3
                  transition-colors duration-200
                  hover:bg-gray-50 dark:hover:bg-gray-800/60
                  text-left
                "
                @click="onSubCategoryClick(sub)"
              >
                <!-- Sub-category Image -->
                <div class="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                  <img
                    v-if="sub.image"
                    :src="sub.image"
                    :alt="sub.name[locale]"
                    class="w-full h-full object-cover"
                  >
                  <div
                    v-else
                    class="w-full h-full flex items-center justify-center"
                  >
                    <UIcon
                      name="i-heroicons-photo"
                      class="w-5 h-5 text-gray-400"
                    />
                  </div>
                </div>

                <!-- Sub-category Name -->
                <span class="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
                  {{ sub.name[locale] }}
                </span>
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Backdrop fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Main panel slide */
.slide-enter-active {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-leave-active {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}

/* Sub-category panel slide */
.subcategory-slide-enter-active {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
  opacity 0.2s ease;
}
.subcategory-slide-leave-active {
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1),
  opacity 0.15s ease;
}
.subcategory-slide-enter-from {
  transform: translateX(-20px);
  opacity: 0;
}
.subcategory-slide-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}
</style>
