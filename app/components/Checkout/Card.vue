<script setup lang="ts">
import type { CartItem } from '~/types/cart.types'

const props = defineProps<{
  item: CartItem
  selectable?: boolean
}>()

const emit = defineEmits(['remove', 'update:quantity'])

const { locale } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''
const formatPrice = (val: string | number) => Number(val).toLocaleString('uz-UZ')

const quantity = computed({
  get: () => props.item.quantity,
  set: (val) => emit('update:quantity', val)
})

const handleRemove = () => {
  emit('remove')
}
</script>

<template>
  <div class="rounded-[20px] p-4 bg-secondary-50 flex gap-4 border border-transparent hover:border-neutral-200 transition-colors">
    <div v-if="selectable">
      <UCheckbox size="xl" />
    </div>
    <div class="flex gap-3 flex-1 overflow-hidden">
      <NuxtImg
        :src="item.product_sku.main_image || item.product_sku.product.main_image"
        class="w-[100px] h-[133px] rounded-xl object-cover shrink-0"
      />
      <div class="flex flex-col justify-between flex-1 min-w-0">
        <div class="space-y-2">
          <div class="flex justify-between items-start gap-4">
            <h2 class="text-sm leading-5 font-normal lg:max-w-[70%] line-clamp-2">
              {{ getLoc(item.product_sku.product.name) }}
            </h2>
            <div class="flex shrink-0">
              <UButton
                variant="link"
                color="neutral"
              >
                <i class="icon-heart" />
              </UButton>
              <UButton
                variant="link"
                color="error"
                @click="handleRemove"
              >
                <i class="i-heroicons-trash w-5 h-5" />
              </UButton>
            </div>
          </div>
          <div
            v-if="item.product_sku.attributes?.length"
            class="flex flex-wrap gap-4 text-gray text-sm font-normal leading-5"
          >
            <p
              v-for="attr in item.product_sku.attributes"
              :key="attr.id"
            >
              {{ getLoc(attr.attribute.name) }}: {{ getLoc(attr.item.name) }}
            </p>
          </div>
        </div>
        <div class="flex items-center justify-between md:justify-end gap-6 pt-2">
          <h2 class="text-lg font-bold shrink-0">
            {{ formatPrice(item.price) }} so‘m
          </h2>
          <UInputNumber
            v-model="quantity"
            :max="item.product_sku.count || 20"
            :min="1"
            variant="none"
            :ui="{ base: 'bg-[#EAEAEA] max-w-[120px] rounded-xl' }"
            color="neutral"
          />
        </div>
      </div>
    </div>
  </div>
</template>
