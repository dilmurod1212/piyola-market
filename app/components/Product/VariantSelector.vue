<script setup lang="ts">
import type { Product, ProductSku, ProductAttribute, ProductAttributeItem } from '~/types/product.types'

const props = defineProps<{
  product: Product
  modelValue?: ProductSku
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', sku: ProductSku): void
}>()

const router = useRouter()
const { locale } = useI18n()
const route = useRoute()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''

// --- 1. Structure Definitions ---

interface AttrDef {
  id: number
  name: any
  isColor: boolean
  values: AttrValueDef[]
}

interface AttrValueDef {
  id: number
  name: any
  valueObj: ProductAttributeItem // full object
}

// Parse unique attributes from SKUs
const attributes = computed<AttrDef[]>(() => {
  if (!props.product.skus?.length) return []

  const groups: Record<number, AttrDef> = {}

  props.product.skus.forEach((sku) => {
    sku.attributes?.forEach((att) => {
      if (!groups[att.attribute_id]) {
        const name = getLoc(att.attribute.name).toLowerCase()
        groups[att.attribute_id] = {
          id: att.attribute_id,
          name: att.attribute.name,
          isColor: name.includes('color') || name.includes('rang') || name.includes('цвет'),
          values: []
        }
      }
      // Check for duplicate values
      const existing = groups[att.attribute_id].values.find(v => v.id === att.attribute_item_id)
      if (!existing) {
        groups[att.attribute_id].values.push({
          id: att.attribute_item_id,
          name: att.item.name,
          valueObj: att.item
        })
      }
    })
  })

  return Object.values(groups)
})

// --- 2. Selection State ---
const selections = reactive<Record<number, number>>({})

// Initialize from modelValue (default SKU)
watch(() => props.modelValue, (newSku) => {
  if (newSku && newSku.attributes) {
    newSku.attributes.forEach((att) => {
      // Only update if different to avoid excess triggers or if empty
      if (selections[att.attribute_id] !== att.attribute_item_id) {
        selections[att.attribute_id] = att.attribute_item_id
      }
    })
  }
}, { immediate: true })

const setSkuId = (skuId: number): void => {
  router.replace({ query: { ...route.query, skuId } })
}
const getSkuForAttributes = (attrs: Record<number, number>) => {
  return props.product.skus?.find((sku) => {
    // Check if every selected attribute matches this SKU's attributes
    // AND the SKU has all defined attributes (though usually uniform)
    return sku.attributes?.every(a => attrs[a.attribute_id] === a.attribute_item_id)
  })
}

// Check if a specific value is available given OTHER current selections
const isValueAvailable = (attrId: number, valueId: number) => {
  // Construct a hypothetical selection where we keep others same but change this one
  const potentialSelection = { ...selections, [attrId]: valueId }

  // We need to check if there is ANY SKU that matches this subset of requirements
  // BUT: The requirement is: "If Color=Black is selected, only Sizes existing for Black are enabled".
  // This means we only care about the intersection of (This Attribute = Value) AND (Other Attributes = Selected).

  return props.product.skus?.some((sku) => {
    // 1. Must match the target value for this attribute
    const hasTargetVal = sku.attributes?.some(a => a.attribute_id === attrId && a.attribute_item_id === valueId)
    if (!hasTargetVal) return false

    // 2. Must match currently selected values for OTHER attributes
    return sku.attributes?.every((a) => {
      if (a.attribute_id === attrId) return true // ignore self (already checked)
      const currentSel = selections[a.attribute_id]
      return currentSel === undefined || a.attribute_item_id === currentSel
    })
  })
}

// Handling User Click
const selectValue = (attrId: number, valueId: number) => {
  if (!isValueAvailable(attrId, valueId)) return // Prevent selecting disabled?
  // actually usually we allow selecting it, but we might need to shift other attributes if they become invalid

  // 1. Set the new value
  selections[attrId] = valueId

  // 2. Validate other attributes.
  // If the new combination doesn't exist, we must find a valid SKU that has the new value
  // and update other attributes to match that valid SKU.
  const exactMatch = getSkuForAttributes(selections)

  if (exactMatch) {
    emit('update:modelValue', exactMatch)
    setSkuId(exactMatch.id)
  } else {
    const sibling = props.product.skus?.find(sku =>
      sku.attributes?.some(a => a.attribute_id === attrId && a.attribute_item_id === valueId)
    )
    if (sibling) {
      sibling.attributes?.forEach((a) => {
        selections[a.attribute_id] = a.attribute_item_id
      })
      emit('update:modelValue', sibling)
      setSkuId(sibling.id)
    }
  }
}

const getValueImage = (attrId: number, valueId: number) => {
  const sku = props.product.skus?.find(s =>
    s.attributes?.some(a => a.attribute_id === attrId && a.attribute_item_id === valueId)
  )
  return sku?.main_image || props.product.main_image
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div
      v-for="attr in attributes"
      :key="attr.id"
    >
      <div class="text-sm text-neutral-500 mb-2">
        {{ getLoc(attr.name) }}:
        <span class="text-neutral-900 dark:text-white font-medium">
          {{ getLoc(attr.values.find(v => v.id === selections[attr.id])?.name) }}
        </span>
      </div>

      <div class="flex flex-wrap gap-[12px]">
        <button
          v-for="val in attr.values"
          :key="val.id"
          :name="getLoc(val.name)"
          :aria-label="getLoc(val.name)"
          class="relative transition-all flex items-center justify-center rounded-[8px]"
          :class="[
            !isValueAvailable(attr.id, val.id) ? 'opacity-30 cursor-not-allowed grayscale' : 'cursor-pointer',
            attr.isColor
              ? 'w-16 h-20 rounded-xl overflow-hidden border-2 border-transparent flex flex-col'
              : 'w-auto px-2 h-[32px] text-[16px] rounded-[40px] font-medium'
          ]"
          :style="!attr.isColor
            ? (selections[attr.id] === val.id ? 'background-color: #010101; color: white;' : 'background-color: #F1F1F1; color: #010101;')
            : (selections[attr.id] === val.id ? 'border-color: var(--color-neutral-900);' : '')"
          @click="isValueAvailable(attr.id, val.id) && selectValue(attr.id, val.id)"
        >
          <!-- Color Type -->
          <template v-if="attr.isColor">
            <div
              class="absolute inset-0 rounded-xl pointer-events-none transition-colors duration-200"
              :class="selections[attr.id] === val.id ? 'border-neutral-900 dark:border-white' : 'border-transparent'"
            />
            <NuxtImg
              :src="getValueImage(attr.id, val.id)"
              class="w-full h-full object-cover"
            />
          </template>

          <!-- Text Type -->
          <template v-else>
            {{ getLoc(val.name) }}
          </template>
        </button>
      </div>
    </div>
  </div>
</template>
