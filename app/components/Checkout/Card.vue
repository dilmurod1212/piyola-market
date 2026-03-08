<script setup lang="ts">
import type { CartItem } from '~/types/cart.types'
import { priceFormatter } from '#imports'

const { t } = useI18n()
const commonStore = useCommonStore()

const props = defineProps<{
  item: CartItem
  selectable?: boolean
  modelValue?: boolean
}>()

const emit = defineEmits(['remove', 'update:quantity', 'update:modelValue'])

const items = computed(() => [props.item])
const { totalWithDiscount } = useDiscountCalculator(items)

const { locale } = useI18n()
const getLoc = (obj: any) => obj?.[locale.value] || obj?.en || ''
const formatPrice = (val: string | number) => Number(val).toLocaleString('uz-UZ')

const quantity = computed({
  get: () => Number(props.item.quantity),
  set: (val) => {
    const nextVal = Number(val)
    if (nextVal !== Number(props.item.quantity)) {
      emit('update:quantity', nextVal)
    }
  }
})

const totalAmount = computed(() => quantity.value * Number(props.item.price))
const handleRemove = () => {
  emit('remove')
}
</script>

<template>
  <div class="rounded-[20px] px-[14px] py-[18px] bg-white flex gap-4 border border-transparent hover:border-neutral-200 transition-colors">
    <div v-if="selectable">
      <UCheckbox
        size="xl"
        :model-value="modelValue"
        @update:model-value="(val) => $emit('update:modelValue', val)"
      />
    </div>
    <div class="flex gap-3 flex-1 overflow-hidden">
      <NuxtImg
        :src="item.product_sku.main_image || item.product_sku.product.main_image"
        class="w-[100px] h-[133px] rounded-xl object-cover shrink-0"
      />
      <div class="flex flex-col justify-between flex-1 min-w-0">
        <div class="space-y-2">
          <div class="flex justify-between items-start gap-4">
            <NuxtLinkLocale
              :to="{ path: `/products/${item.product_sku.product.slug}`, query: { skuId: item.product_sku_id } }"
              class="text-sm leading-5 font-normal lg:max-w-[70%] line-clamp-2"
            >
              {{ getLoc(item.product_sku.product?.name) }}
            </NuxtLinkLocale>
            <div class="flex shrink-0">
              <LazyAppFavoriteButton :product="item.product_sku.product" />
              <UButton
                :loading="commonStore.loadingUrl.has(`delete-cart-${item.product_sku_id}`)"
                variant="link"

                icon="i-lucide-trash-2"
                @click="handleRemove"
              />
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
              {{ getLoc(attr.attribute?.name) }}: {{ getLoc(attr.item?.name) }}
            </p>
          </div>
        </div>
        <div class="flex items-center justify-between md:justify-end gap-6 pt-2">
          <h2 class="text-lg font-bold shrink-0">
            {{ priceFormatter(totalWithDiscount) }}
          </h2>
          <UInputNumber
            v-model="quantity"
            :disabled="commonStore.loadingUrl.has(`update-quantity-${item.product_sku_id}`)"
            :max="item.product_sku.count || 20"
            :min="1"
            variant="none"
            :ui="{ base: 'bg-[#EAEAEA] max-w-[120px] rounded-xl' }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
