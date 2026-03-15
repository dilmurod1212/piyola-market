<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core'

const props = withDefaults(defineProps<{
  items: {
    value: string | number
    label: string
  }[]
  size?: 'xs' | 'sm' | 'md' | 'lg'
  block?: boolean
  isWhite?: boolean
}>(), {
  size: 'md',
  isWhite: false
})

const modelValue = defineModel({
  required: true
})

const isWhite = computed(() => props.isWhite)

const tabsRef = useTemplateRef('tabsRef')
const indicatorStyle = ref({ left: '0px', width: '0px' })

function updateIndicator() {
  if (!tabsRef.value) return
  const activeIndex = props.items.findIndex(item => item.value === modelValue.value)
  const buttons = tabsRef.value.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  const activeBtn = buttons[activeIndex]
  if (activeBtn) {
    indicatorStyle.value = {
      left: `${activeBtn.offsetLeft}px`,
      width: `${activeBtn.offsetWidth}px`
    }
  }
}

watch(modelValue, () => nextTick(updateIndicator), { immediate: true })
onMounted(() => nextTick(updateIndicator))

useResizeObserver(tabsRef, (entries) => {
  const entry = entries[0]
  const { width } = entry.contentRect
  if (width) updateIndicator()
})
const sizeClasses = computed(() => {
  const map = {
    xs: 'text-xs px-2 py-1',
    sm: 'text-xs px-2.5 py-1.5',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-sm px-4 py-2'
  }
  return map[props.size]
})

const containerPadding = computed(() => {
  return props.size === 'xs' ? 'p-0.5' : 'p-1'
})
</script>

<template>
  <div
    ref="tabsRef"
    role="tablist"
    class="relative inline-flex bg-secondary-300 rounded-xl"
    :class="[containerPadding, block?'flex!':'', isWhite && 'bg-white!']"
  >
    <!-- Animated indicator -->
    <div
      class="absolute top-1 bottom-1 bg-white rounded-lg shadow-sm transition-all duration-300 ease-out"
      :class="[size === 'xs' ? 'top-0.5 bottom-0.5' : '', isWhite && 'bg-secondary-300!']"
      :style="{
        left: indicatorStyle.left,
        width: indicatorStyle.width
      }"
    />

    <!-- Tabs -->
    <button
      v-for="item in items"
      :key="item.value"
      role="tab"
      :aria-selected="modelValue === item.value"
      :tabindex="modelValue === item.value ? 0 : -1"
      class="relative z-10 font-medium rounded-lg transition-colors duration-200 whitespace-nowrap"
      :class="[
        sizeClasses,
        modelValue === item.value
          ? 'text-gray-900'
          : 'text-gray-400 hover:text-gray-500',
        block ? 'flex-1' : ''
      ]"
      @click="modelValue = item.value"
    >
      {{ item.label }}
    </button>
  </div>
</template>
