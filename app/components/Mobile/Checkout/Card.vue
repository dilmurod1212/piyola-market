<script setup lang="ts">
import type { CartItem } from '~/types/cart.types'
import type { DropdownMenuItem } from '#ui/components/DropdownMenu.vue'
import { computed } from '#imports'

const { t } = useI18n()
const commonStore = useCommonStore()

const props = defineProps<{
  item: CartItem
  selectable?: boolean
  modelValue?: boolean
}>()

const emit = defineEmits(['remove', 'update:quantity', 'update:modelValue'])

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

const dropdownItems = computed<DropdownMenuItem[][]>(
  () => ([
    [
      {
        label: t('common.share'),
        icon: 'i-heroicons-share',
        onSelect: async () => {
          if (navigator.share) {
            await navigator.share({
              title: props.item.product_sku.product.name[locale.value],
              url: `${window.location.origin}/products/${props.item.product_sku.product.slug}`
            })
          }
        }
      },
      {
        label: t('common.delete'),
        icon: 'i-heroicons-trash',
        color: 'error',
        onSelect: () => {
          handleRemove()
        }
      }
    ]
  ])
)

const handleRemove = () => {
  emit('remove')
}
</script>

<template>
  <div class="rounded-[20px] p-4 sm:p-6 bg-white flex flex-col gap-3">
    <div class="w-full flex gap-4 items-start">
      <div class="relative">
        <NuxtImg
          :src="item.product_sku.main_image || item.product_sku.product.main_image"
          class="w-[75px] h-[100px] rounded-xl object-cover shrink-0"
        />
        <div
          v-if="selectable"
          class="absolute left-1 top-1"
        >
          <UCheckbox
            size="xl"
            :ui="{ base: 'border-2 border-white' }"
            :model-value="modelValue"
            @update:model-value="(val) => $emit('update:modelValue', val)"
          />
        </div>
      </div>
      <div class="flex flex-col justify-between flex-1 min-w-0">
        <div class="space-y-2">
          <div class="flex justify-between items-start gap-4">
            <NuxtLinkLocale
              :to="{ path: `/products/${item.product_sku.product.slug}`, query: { skuId: item.product_sku_id } }"
              class="text-sm leading-5 font-normal line-clamp-2"
            >
              {{ getLoc(item.product_sku.product?.name) }}
            </NuxtLinkLocale>
            <div class="flex shrink-0">
              <UDropdownMenu :items="dropdownItems">
                <UButton
                  :loading="commonStore.loadingUrl.has(`delete-cart-${item.product_sku_id}`)"
                  variant="ghost"
                  class="text-gray"
                  icon="i-heroicons-ellipsis-vertical"
                />
              </UDropdownMenu>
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
      </div>
    </div>
    <div class="flex-center-between gap-4">
      <h2 class="text-lg font-semibold shrink-0">
        {{ formatPrice(totalAmount) }} {{ t('common.sum') }}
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
</template>
