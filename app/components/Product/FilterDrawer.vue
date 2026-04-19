<script setup lang="ts">
import FilterDrawerSection from '~/components/Product/FilterDrawerSection.vue'
import { useDevice } from '#imports'
import type { IFilterOptions } from '~/types/product.types'
import useFilterStore from '~/stores/filter'
import type { IFilterData } from '~/types/common.types'

const { isMobile } = useDevice()
const { locale } = useI18n()
const route = useRoute()
const router = useRouter()

const filterStore = useFilterStore()
const { state } = storeToRefs(filterStore)

defineProps<{
  options: IFilterOptions | null
  categoryId: number | null
}>()

const filterData = reactive<IFilterData>({
  brand_id: [],
  attributes: [],
  min_price: undefined,
  max_price: undefined
})

const isFullDrawerOpen = defineModel<boolean>('open', { default: false })

watch(() => isFullDrawerOpen.value, (value) => {
  if (value) {
    filterData.attributes = state.value.attributes
    filterData.min_price = state.value.min_price
    filterData.max_price = state.value.max_price
    filterData.brand_id = state.value.brand_id
  }
})

const isColorAttribute = (attr: any) => {
  return attr.slug?.includes('color')
    || attr.name.en?.toLowerCase() === 'color'
    || attr.name.uz?.toLowerCase() === 'rang'
    || attr.name.ru?.toLowerCase() === 'цвет'
}

const selectCategory = (categorySlug: string) => {
  if (route.params.category !== categorySlug) {
    router.push({
      params: { ...route.params, category: categorySlug },
      query: { ...route.query }
    })
  }
}

const applyFullDrawerFilters = () => {
  filterStore.applyFilters(filterData)
  isFullDrawerOpen.value = false
}
const clearFilters = () => {
  filterData.brand_id = []
  filterData.attributes = []
  filterData.min_price = undefined
  filterData.max_price = undefined
  filterStore.clearFilters()
}
</script>

<template>
  <UDrawer
    v-model:open="isFullDrawerOpen"
    :direction="isMobile ? 'bottom' : 'right'"
    :handle="isMobile"
  >
    <template #content>
      <div
        class="md:max-w-100 flex flex-col gap-2 bg-muted"
        :class="{ 'max-h-[85vh] min-h-[50dvh]': isMobile }"
      >
        <div class="flex p-4 sm:p-6 flex-col items-center w-full bg-white">
          <div class="flex items-center justify-between w-full">
            <h2 class="text-lg font-semibold text-neutral-900 ">
              {{ $t('filters.filter') }}
            </h2>
            <UButton
              v-if="!isMobile"
              variant="ghost"
              icon="i-heroicons-x-mark-20-solid"
              class="rounded-full"
              @click="isFullDrawerOpen = false"
            />
          </div>
        </div>
        <div class="grow space-y-2 overflow-y-auto">
          <!-- Price Section -->
          <FilterDrawerSection :title="$t('filters.price_range')">
            <div class="grid grid-cols-2 gap-3">
              <div class="flex flex-col gap-1">
                <label class="text-xs text-neutral-500">{{ $t('filters.from') }}</label>
                <UInput
                  v-model="filterData.min_price"
                  v-maska="{ number: 'integer' }"
                  :maxlength="12"
                  placeholder="0"
                  size="xl"
                  :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
                >
                  <template #trailing>
                    <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                  </template>
                </UInput>
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-xs text-neutral-500">{{ $t('filters.to') }}</label>
                <UInput
                  v-model="filterData.max_price"
                  v-maska="{ number: 'integer' }"
                  :maxlength="12"
                  placeholder="0"
                  size="xl"
                  :ui="{ base: 'bg-gray-50 border-none ring-0 focus:ring-0 rounded-xl' }"
                >
                  <template #trailing>
                    <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                  </template>
                </UInput>
              </div>
            </div>
          </FilterDrawerSection>

          <!-- Categories Section -->
          <FilterDrawerSection
            v-if="options?.categories?.length"
            :title="$t('filters.categories')"
          >
            <div class="space-y-1">
              <template
                v-for="cat in options.categories"
                :key="cat.id"
              >
                <template v-if="cat.children?.length">
                  <button
                    v-for="sub in cat.children"
                    :key="sub.id"
                    :name="sub.name[locale]"
                    :aria-label="cat.name[locale]"
                    class="block w-full text-left text-sm py-2 px-1 rounded hover:bg-gray-50 transition-colors"
                    :class="categoryId === sub.id ? 'font-semibold text-primary-500' : 'text-neutral-600'"
                    @click="selectCategory(sub.slug)"
                  >
                    {{ sub.name[locale] }}
                  </button>
                </template>
                <button
                  v-else
                  :name="cat.name[locale]"
                  :aria-label="cat.name[locale]"
                  class="block w-full text-left text-sm py-2 px-1 rounded hover:bg-gray-50 transition-colors"
                  :class="categoryId === cat.id ? 'font-semibold text-primary-500' : 'text-neutral-600'"
                  @click="selectCategory(cat.slug)"
                >
                  {{ cat.name[locale] }}
                </button>
              </template>
            </div>
          </FilterDrawerSection>

          <!-- Attributes Sections -->
          <FilterDrawerSection
            v-for="attr in options?.attributes"
            :key="attr.id"
            :title="attr.name[locale]"
            class="capitalize"
          >
            <UCheckboxGroup
              v-model="filterData.attributes"
              :items="attr.items"
              value-key="id"
              :ui="{ fieldset: 'gap-y-5', label: 'text-base', item: 'items-center' }"
            >
              <template #label="{ item }">
                <div
                  v-if="isColorAttribute(attr)"
                  class="flex items-center gap-2"
                >
                  <div
                    class="w-5 h-5 rounded-full border border-gray-200"
                    :style="{ backgroundColor: item.color || '#ccc' }"
                  />
                  {{ item.name[locale] }}
                </div>
                <span v-else>{{ item.name[locale] }}</span>
              </template>
            </UCheckboxGroup>
          </FilterDrawerSection>

          <!-- Brands Section -->
          <FilterDrawerSection
            v-if="options?.brands?.length"
            :title="$t('filters.brands')"
          >
            <UCheckboxGroup
              v-model="filterData.brand_id"
              :items="options.brands"
              value-key="id"
              :ui="{ fieldset: 'gap-y-5', label: 'text-base', item: 'items-center' }"
            >
              <template #label="{ item }">
                <div class="flex items-center gap-2">
                  <img
                    v-if="item.image"
                    :src="item.image"
                    class="w-6 h-6 object-contain"
                    :alt="item.name"
                  >
                  <span class="text-sm font-medium text-neutral-700">{{ item.name }}</span>
                </div>
              </template>
            </UCheckboxGroup>
          </FilterDrawerSection>
        </div>
        <div class="flex p-4 sm:p-6 md:flex-col gap-3 w-full bg-white">
          <AppButton
            block
            color="black"
            :label="$t('filters.show')"
            @click="applyFullDrawerFilters"
          />
          <AppButton
            block
            color="gray"
            :label="$t('filters.clear_filter')"
            @click="clearFilters"
          />
        </div>
      </div>
    </template>
  </UDrawer>
</template>
