<script setup lang="ts">
import type { IFilterAttribute, IFilterOptions } from '~/types/product.types'
import useFilterStore from '~/stores/filter'
import type { IFilterData } from '~/types/common.types'
import { useElementHeightPercent } from '~/composables/useElementHeightPercent'

const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()

const drawerContent = useTemplateRef('drawerContentRef')
const { heightPercent } = useElementHeightPercent(drawerContent)
const showScroll = computed(() => heightPercent.value > 70)

const filterStore = useFilterStore()
const { state: data } = storeToRefs(filterStore)

const props = defineProps<{
  sortOptions: {
    value: string
    label: string
  }[]
  options: IFilterOptions | null
  categoryId: number | null
  type: 'sort' | 'price' | 'category' | 'brands' | 'attribute'
  title: string
  hasActiveFilters: boolean
  attribute?: IFilterAttribute
}>()

const isMobileDrawerOpen = defineModel<boolean>('open', { default: false })

const state = reactive<IFilterData>({
  brand_id: [],
  attributes: [],
  min_price: undefined,
  max_price: undefined,
  sort: ''
})

const types = {
  sort: 'sort', price: ['min_price', 'max_price'], category: 'category_id', brands: 'brand_id', attribute: 'attributes'
}

const hasAnySelection = computed(() => {
  if (props.type === 'sort') return !!data.value.sort
  else if (props.type === 'price') return !!data.value.min_price || !!data.value.max_price
  else if (props.type === 'attribute') return data.value.attributes.length > 0
  else if (props.type === 'brands') return data.value.brand_id.length > 0
})

onMounted(() => {
  setData()
})

const setData = () => {
  state.min_price = data.value.min_price
  state.max_price = data.value.max_price
  state.brand_id = data.value.brand_id
  state.attributes = data.value.attributes
  state.sort = data.value.sort
}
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

const applyMobileDrawer = () => {
  isMobileDrawerOpen.value = false
  if (typeof types[props.type] === 'string') {
    const type: keyof IFilterData = types[props.type]
    data.value[type] = state[type]
  } else if (Array.isArray(types[props.type])) {
    types[props.type].forEach((item) => {
      data.value[item] = state[item]
    })
  }
}

const clearMobileDrawer = () => {
  if (props.type === 'sort') {
    state.sort = ''
    data.value.sort = ''
  } else if (props.type === 'price') {
    state.min_price = undefined
    state.max_price = undefined
    data.value.min_price = undefined
    data.value.max_price = undefined
  } else if (props.type === 'attribute') {
    state.attributes = []
    data.value.attributes = []
  } else if (props.type === 'brands') {
    state.brand_id = []
    data.value.brand_id = []
  }
}
</script>

<template>
  <UDrawer
    v-model:open="isMobileDrawerOpen"
    direction="bottom"
    :handle="true"
  >
    <template #content>
      <UContainer
        class=" py-4 sm:p-6 flex flex-col gap-4"
      >
        <div class="flex flex-col items-center w-full">
          <h2 class="text-xl font-semibold text-neutral-900 dark:text-white w-full text-left">
            {{ title }}
          </h2>
        </div>
        <div
          ref="drawerContentRef"
          class="grow min-h-[40dvh] max-h-[70dvh]"
          :class="{ 'overflow-y-auto': showScroll }"
        >
          <div
            v-if="type === 'sort'"
            class="space-y-1"
          >
            <URadioGroup
              v-model="state.sort"
              :items="sortOptions"
              :ui="{ fieldset: 'gap-y-4', label: 'text-base text-neutral-900 dark:text-white' }"
            />
          </div>

          <div
            v-else-if="type === 'price'"
            class="space-y-4"
          >
            <div class="grid grid-cols-2 gap-3">
              <div class="flex flex-col gap-1">
                <label class="text-xs text-neutral-500">{{ $t('filters.from') }}</label>
                <UInput
                  v-model="state.min_price"
                  v-maska="{ number: 'integer' }"
                  :placeholder="t('filters.min')"
                  size="xl"
                  :ui="{ base: 'bg-gray-100 border-none ring-0 focus:ring-0 rounded-xl' }"
                >
                  <template #trailing>
                    <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                  </template>
                </UInput>
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-xs text-neutral-500">{{ $t('filters.to') }}</label>
                <UInput
                  v-model="state.max_price"
                  v-maska="{ number: 'integer' }"
                  :placeholder="t('filters.max')"
                  size="xl"
                  :ui="{ base: 'bg-gray-100 border-none ring-0 focus:ring-0 rounded-xl' }"
                >
                  <template #trailing>
                    <span class="text-gray-500 text-xs">{{ $t('common.sum') }}</span>
                  </template>
                </UInput>
              </div>
            </div>
          </div>

          <!-- Categories -->
          <div
            v-else-if="type === 'category'"
            class="space-y-1"
          >
            <button
              v-for="cat in options?.categories"
              :key="cat.id"
              :name="cat.name[locale]"
              :aria-label="cat.name[locale]"
              class="block w-full text-left text-base py-3 px-2 rounded-xl hover:bg-gray-50 transition-colors"
              :class="categoryId === cat.id ? 'font-semibold text-primary-500 bg-gray-50' : 'text-neutral-700'"
              @click="selectCategory(cat.slug)"
            >
              {{ cat.name[locale] }}
            </button>
          </div>

          <!-- Brands -->
          <div
            v-else-if="type === 'brands'"
            class="space-y-1"
          >
            <UCheckboxGroup
              v-model="state.brand_id"
              :items="options?.brands || []"
              value-key="id"
              :ui="{ fieldset: 'gap-y-4', label: 'text-base', item: 'items-center' }"
            >
              <template #label="{ item }">
                <div class="flex items-center gap-2">
                  <img
                    v-if="item.image"
                    :src="item.image"
                    class="w-6 h-6 object-contain"
                    :alt="item.name"
                  >
                  <span class="text-neutral-900 dark:text-white">{{ item.name }}</span>
                </div>
              </template>
            </UCheckboxGroup>
          </div>

          <!-- Attribute -->
          <div
            v-else-if="type === 'attribute' && attribute"
            class="space-y-1"
          >
            <UCheckboxGroup
              v-model="state.attributes"
              :items="attribute.items || []"
              value-key="id"
              :ui="{ fieldset: 'gap-y-4', label: 'text-base', item: 'items-center' }"
            >
              <template #label="{ item }">
                <div
                  v-if="isColorAttribute(attribute)"
                  class="flex items-center gap-2"
                >
                  <div
                    class="w-5 h-5 rounded-full border border-gray-200"
                    :style="{ backgroundColor: item?.color || '#ccc' }"
                  />
                  <span class="text-neutral-900 dark:text-white">{{ item.name[locale] }}</span>
                </div>
                <span
                  v-else
                  class="text-neutral-900 dark:text-white"
                >{{ item.name[locale] }}</span>
              </template>
            </UCheckboxGroup>
          </div>
        </div>
        <div>
          <!-- Single button -->
          <AppButton
            v-if="!hasAnySelection"
            block
            :label="$t('filters.show')"
            color="black"
            @click="applyMobileDrawer"
          />

          <!-- Two buttons -->
          <div
            v-else
            class="flex gap-3 w-full"
          >
            <AppButton
              class="flex-1"
              color="gray"
              :label="$t('common.clear')"
              @click="clearMobileDrawer"
            />
            <AppButton
              class="flex-1"
              color="black"
              :label="$t('filters.show')"
              @click="applyMobileDrawer"
            />
          </div>
        </div>
      </UContainer>
    </template>
  </UDrawer>
</template>
