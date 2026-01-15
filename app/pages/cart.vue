<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import { CartService } from '~/services/cart.api'
import type { CartItem, CartResponse } from '~/types/cart.types'

const { t } = useI18n()

const breadcrumbs = [
  { label: 'Asosiy', to: '/' },
  { label: 'Savat' }
]

const items = ref<CartItem[]>([])
const isLoading = ref(true)

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

const totalItems = computed(() => items.value.reduce((acc, item) => acc + item.quantity, 0))
const totalPrice = computed(() => items.value.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0))

const fetchCart = async () => {
  isLoading.value = true
  try {
    const res = await CartService.getCart() as CartResponse
    items.value = res?.items || []
  } catch (err) {
    console.error('Failed to fetch cart:', err)
    items.value = []
  } finally {
    isLoading.value = false
  }
}

const updateQuantity = async (skuId: number, quantity: number) => {
  if (quantity <= 0) {
    await removeItem(skuId)
    return
  }
  try {
    const res = await CartService.updateCart(skuId, quantity)
    items.value = res?.items || []
  } catch (err) {
    console.error('Failed to update quantity:', err)
  }
}

const removeItem = async (skuId: number) => {
  const item = items.value.find(i => i.product_sku_id === skuId)
  if (!item) return
  try {
    await CartService.deleteItem(item.id)
    await fetchCart()
  } catch (err) {
    console.error('Failed to remove item:', err)
  }
}

onMounted(() => {
  fetchCart()
})
</script>

<template>
  <div class="bg-muted min-h-screen py-6">
    <UContainer>
      <div class="mb-5">
        <Breadcrumbs
          :items="breadcrumbs"
        />
      </div>

      <!-- Loading State -->
      <div
        v-if="isLoading"
        class="flex flex-col lg:flex-row gap-5"
      >
        <div class="p-6 rounded-3xl bg-secondary-50 flex-1 space-y-4">
          <USkeleton class="h-8 w-48 rounded-lg mb-6" />
          <USkeleton class="h-6 w-64 rounded-lg mb-8" />
          <CheckoutCardSkeleton
            v-for="i in 3"
            :key="i"
          />
        </div>
        <div class="p-6 rounded-3xl bg-secondary-50 lg:w-[400px] shrink-0 h-fit space-y-6">
          <USkeleton class="h-7 w-40 rounded-lg" />
          <div class="space-y-4">
            <div class="flex justify-between">
              <USkeleton class="h-4 w-24 rounded" />
              <USkeleton class="h-4 w-12 rounded" />
            </div>
            <div class="flex justify-between">
              <USkeleton class="h-4 w-24 rounded" />
              <USkeleton class="h-4 w-12 rounded" />
            </div>
          </div>
          <USkeleton class="h-10 w-full rounded-xl pt-4 border-t" />
          <USkeleton class="h-12 w-full rounded-xl mt-6" />
        </div>
      </div>

      <!-- Content State -->
      <div
        v-else-if="items.length"
        class="flex flex-col lg:flex-row gap-5"
      >
        <!-- Left Side: Items List -->
        <div class="p-6 rounded-3xl bg-secondary-50 flex-1">
          <h2 class="text-xl font-bold flex items-center gap-2">
            Savat
            <span class="text-gray text-sm font-medium leading-5">
              {{ totalItems }} ta mahsulot
            </span>
          </h2>

          <div class="mt-4 flex gap-4 items-center">
            <UCheckbox
              size="xl"
              label="Barcha mahsulotlarni tanlash"
              :model-value="true"
            />
            <span class="text-gray text-sm font-medium leading-5">
              {{ totalItems }} ta mahsulot tanlandi
            </span>
          </div>

          <USeparator class="my-6" />

          <div class="space-y-4">
            <CheckoutCard
              v-for="item in items"
              :key="item.id"
              :item="item"
              selectable
              @remove="removeItem(item.product_sku_id)"
              @update:quantity="(val) => updateQuantity(item.product_sku_id, val)"
            />
          </div>
        </div>

        <!-- Right Side: Summary -->
        <div class="p-6 rounded-3xl bg-secondary-50 lg:w-[400px] shrink-0 h-fit">
          <h3 class="text-lg font-bold mb-4">
            Buyurtma xulosasi
          </h3>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-500">Mahsulotlar soni:</span>
              <span>{{ totalItems }} ta</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Yetkazib berish:</span>
              <span class="text-green-600 font-medium">Bepul</span>
            </div>
          </div>
          <div class="flex justify-between items-center font-bold text-lg mt-4 pt-4 border-t">
            <span>Jami:</span>
            <span>{{ formatPrice(totalPrice) }} so‘m</span>
          </div>
          <UButton
            color="neutral"
            class="w-full justify-center mt-6 bg-black! text-white rounded-2xl h-12"
            to="/checkout"
          >
            Rasmiylashtirishga o'tish
          </UButton>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-20 bg-secondary-50 rounded-3xl"
      >
        <UIcon
          name="i-heroicons-shopping-cart"
          class="w-16 h-16 text-gray-400 mb-4"
        />
        <h2 class="text-2xl font-bold mb-2">
          Savatingiz bo'sh
        </h2>
        <p class="text-gray-500 mb-6">
          Siz birorta ham mahsulot qo'shmadingiz
        </p>
        <UButton
          to="/"
          color="neutral"
          variant="solid"
          class="bg-black! text-white px-8 h-12 rounded-xl"
        >
          Xarid qilishni boshlash
        </UButton>
      </div>
    </UContainer>
  </div>
</template>
