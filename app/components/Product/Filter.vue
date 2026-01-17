<script setup lang="ts">
const props = defineProps<{
  modelValue: number | null;
}>();

const emit = defineEmits<{
  "update:modelValue": [id: number | null];
  "filter:brands": [brands: number[]];
  "filter:price": [price: { min: number | null; max: number | null }];
}>();

const commonStore = useCommonStore();
const { locale } = useI18n();

onMounted(() => {
  if (!commonStore.brands.length) {
    commonStore.fetchBrands()
  }
})

const localCategories = ref([]);

// --- Brands ---
const selectedBrands = ref<number[]>([]);


watch(selectedBrands, (val) => {
  emit("filter:brands", val);
});

// --- Price ---
const priceMin = ref<number | null>(null);
const priceMax = ref<number | null>(null);

watch([priceMin, priceMax], () => {
  emit("filter:price", { min: priceMin.value, max: priceMax.value });
});
</script>

<template>
  <div class="rounded-3xl bg-white shadow dark:bg-neutral-800 p-5">
    <!-- CATEGORIES -->
    <div>
      <h3 class="font-bold text-base mb-4 dark:text-white">Categories</h3>

      <div class="space-y-4">
        <template v-for="parent in commonStore.categories" :key="parent.id">
          <UCollapsible
            v-if="parent.children?.length"
            :ui="{
              root: 'space-y-2',
            }"
          >
            <template #default="{ open }">
              <button class="flex items-center justify-between w-full group">
                <span
                  class="font-semibold text-sm text-neutral-900 dark:text-white group-hover:text-primary-500 transition-colors"
                >
                  {{ parent.name[locale] }}
                </span>
                <UIcon
                  name="i-heroicons-chevron-down-20-solid"
                  class="w-5 h-5 text-neutral-400 transition-transform duration-200"
                  :class="[open && 'rotate-180']"
                />
              </button>
            </template>

            <template #content>
              <div class="pl-0 pt-2 space-y-1">
                <button
                  v-for="child in parent.children"
                  :key="child.id"
                  @click="$emit('update:modelValue', child.id)"
                  class="flex items-center w-full text-left py-1 text-sm transition-colors"
                  :class="[
                    modelValue === child.id
                      ? 'text-primary-500 font-medium'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-primary-500'
                  ]"
                >
                  <span
                    class="w-4 h-4 mr-2 rounded border border-gray-300 dark:border-gray-600 flex items-center justify-center transition-colors"
                    :class="{ 'bg-primary-500 border-primary-500': modelValue === child.id }"
                  >
                   <UIcon v-if="modelValue === child.id" name="i-heroicons-check-20-solid" class="w-3 h-3 text-white" />
                  </span>
                  {{ child.name[locale] }}
                </button>
              </div>
            </template>
          </UCollapsible>
        </template>
      </div>
    </div>

    <!-- BRANDS -->
    <div class="">
      <h3 class="font-bold text-base mb-4 dark:text-white">Brands</h3>
      <UCheckboxGroup
        v-model="selectedBrands"
        :items="commonStore.brands"
        value-key="id"
        label-key="name"
        :ui="{
          wrapper: 'items-center',
          label: 'text-sm text-neutral-600 dark:text-neutral-400 font-normal',
          base: 'cursor-pointer w-4 h-4 rounded text-primary-500 focus:ring-primary-500',
        }"
      />
    </div>

    <!-- PRICE -->
    <div>
      <h3 class="font-bold text-base mb-4 dark:text-white">Price</h3>
      <UCollapsible>
        <template #default="{ open }">
          <button class="flex items-center justify-between w-full mb-4">
            <h3 class="font-bold text-base dark:text-white">Price</h3>
            <UIcon
              name="i-heroicons-chevron-down-20-solid"
              class="w-5 h-5 text-neutral-400 transition-transform duration-200"
              :class="[open && 'rotate-180']"
            />
          </button>
        </template>

        <template #content>
          <div class="flex items-center gap-2">
            <UInput
              v-model="priceMin"
              type="number"
              placeholder="Min"
              size="sm"
              :ui="{ icon: { trailing: { pointer: '' } } }"
            >
            </UInput>
            <span class="text-neutral-400">-</span>
            <UInput
              v-model="priceMax"
              type="number"
              placeholder="Max"
              size="sm"
            />
          </div>
        </template>
      </UCollapsible>
    </div>
  </div>
</template>
