<script setup lang="ts">
import type { Product, ProductSku, ProductAttributeItem } from '~/types/product.types'

const props = defineProps<{
  product: Product
  modelValue?: ProductSku
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', sku: ProductSku): void
}>()

const { locale } = useI18n()
const router = useRouter()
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
  valueObj: ProductAttributeItem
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

watch(() => props.modelValue, (newSku) => {
  if (newSku && newSku.attributes) {
    newSku.attributes.forEach((att) => {
      if (selections[att.attribute_id] !== att.attribute_item_id) {
        selections[att.attribute_id] = att.attribute_item_id
      }
    })
  }
}, { immediate: true })

// --- 3. Computing Availability & SKU Resolution ---
const setSkuId = (skuId: number): void => {
  router.replace({ query: { ...route.query, skuId } })
}

const getSkuForAttributes = (attrs: Record<number, number>) => {
  return props.product.skus?.find((sku) => {
    return sku.attributes?.every(a => attrs[a.attribute_id] === a.attribute_item_id)
  })
}

const isValueAvailable = (attrId: number, valueId: number) => {
  return props.product.skus?.some((sku) => {
    const hasTargetVal = sku.attributes?.some(a => a.attribute_id === attrId && a.attribute_item_id === valueId)
    if (!hasTargetVal) return false

    return sku.attributes?.every((a) => {
      if (a.attribute_id === attrId) return true
      const currentSel = selections[a.attribute_id]
      return currentSel === undefined || a.attribute_item_id === currentSel
    })
  })
}

const selectValue = (attrId: number, valueId: number) => {
  if (!isValueAvailable(attrId, valueId)) return

  selections[attrId] = valueId

  const exactMatch = getSkuForAttributes(selections)
  window.scrollTo({ top: 0, behavior: 'smooth' })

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
  <UContainer
    v-if="attributes?.length"
    class="py-4 rounded-2xl bg-white flex flex-col gap-5"
  >
    <div
      v-for="attr in attributes"
      :key="attr.id"
    >
      <!-- Label -->
      <div class="text-base text-neutral-400 mb-3">
        {{ getLoc(attr.name) }}:
        <span class="text-neutral-900 font-semibold">
          {{ getLoc(attr.values.find(v => v.id === selections[attr.id])?.name) }}
        </span>
      </div>

      <!-- Values -->
      <div class="flex flex-wrap gap-3">
        <button
          v-for="val in attr.values"
          :key="val.id"
          :name="getLoc(val.name)"
          :aria-label="getLoc(val.name)"
          :disabled="!isValueAvailable(attr.id, val.id)"
          class="transition-all duration-200"
          :class="[
            !isValueAvailable(attr.id, val.id) && 'opacity-30 cursor-not-allowed grayscale',
            attr.isColor
              ? 'w-[72px] h-[96px] rounded-xl overflow-hidden border-2'
              : 'min-w-[72px] h-10 px-5 rounded-full text-base font-medium'
          ]"
          :style="attr.isColor
            ? { borderColor: selections[attr.id] === val.id ? '#010101' : '#F1F1F1' }
            : {
              backgroundColor: selections[attr.id] === val.id ? '#010101' : '#F1F1F1',
              color: selections[attr.id] === val.id ? '#FFFFFF' : '#010101'
            }"
          @click="selectValue(attr.id, val.id)"
        >
          <!-- Color Type - Image -->
          <template v-if="attr.isColor">
            <NuxtImg
              :src="getValueImage(attr.id, val.id)"
              :alt="getLoc(val.name)"
              class="w-full h-full object-cover"
            />
          </template>

          <!-- Size/Text Type -->
          <template v-else>
            {{ getLoc(val.name) }}
          </template>
        </button>
      </div>
    </div>
  </UContainer>
</template>
