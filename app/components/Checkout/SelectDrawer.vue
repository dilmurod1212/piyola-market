<script setup lang="ts">
interface SelectItem {
  id: number | string
  name: Record<string, string>
}

const props = defineProps<{
  modelValue?: string | number
  items: SelectItem[]
  title: string
  placeholder: string
  searchPlaceholder?: string
  disabled?: boolean
  error?: string
  name?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const isOpen = ref(false)
const search = ref('')

const selectedItem = computed(() =>
  props.items.find(item => String(item.id) === String(props.modelValue))
)

const displayLabel = computed(() =>
  selectedItem.value?.name?.uz || props.placeholder
)

const filteredItems = computed(() => {
  if (!search.value) return props.items
  const q = search.value.toLowerCase()
  return props.items.filter(item =>
    Object.values(item.name).some(v => v?.toLowerCase().includes(q))
  )
})

const select = (item: SelectItem) => {
  emit('update:modelValue', item.id)
  isOpen.value = false
  search.value = ''
}

const open = () => {
  if (props.disabled) return
  isOpen.value = true
  search.value = ''
}

defineExpose({ open })
</script>

<template>
  <div>
    <!-- Mobile Button -->
    <button
      :id="name"
      type="button"
      class="w-full flex items-center justify-between rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border transition-all text-left"
      :class="[
        error ? 'border-red-500!' : 'border-transparent',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      ]"
      @click="open"
    >
      <span
        :class="modelValue ? 'text-neutral-900' : 'text-neutral-400'"
        class="truncate"
      >
        {{ displayLabel }}
      </span>
      <UIcon
        name="i-heroicons-chevron-down-20-solid"
        class="text-neutral-400 shrink-0 size-5"
      />
    </button>
    <!--    <p -->
    <!--      v-if="error" -->
    <!--      class="text-red-500 text-sm mt-1" -->
    <!--    > -->
    <!--      {{ error }} -->
    <!--    </p> -->

    <!-- Drawer -->
    <UDrawer
      v-model:open="isOpen"
      direction="bottom"
      handle
    >
      <template #content>
        <div class="w-full max-h-[80vh] flex flex-col p-4 sm:p-6">
          <div class="">
            <h3 class="text-lg font-bold text-neutral-900 mb-3">
              {{ title }}
            </h3>
          </div>
          <div class="grow overflow-y-auto w-full">
            <div
              v-if="filteredItems.length === 0"
              class="py-4 text-center text-neutral-400"
            >
              {{ $t('common.no_results') || 'Natija topilmadi' }}
            </div>
            <div
              v-for="item in filteredItems"
              :key="item.id"
              class="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0 cursor-pointer active:bg-neutral-50 rounded-lg transition-colors"
              @click="select(item)"
            >
              <span
                class="text-sm"
                :class="String(item.id) === String(modelValue) ? 'text-primary font-semibold' : 'text-neutral-900'"
              >
                {{ item.name?.uz || item.name?.en || '' }}
              </span>
              <UIcon
                v-if="String(item.id) === String(modelValue)"
                name="i-heroicons-check-20-solid"
                class="text-primary size-5 shrink-0"
              />
            </div>
          </div>
        </div>
      </template>
    </UDrawer>
  </div>
</template>
