<script setup lang="ts">
interface Props {
  totalItems: number
  totalPrice: number
  discount?: number
  promoDiscount?: number
  deliveryPrice?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  discount: 0,
  promoDiscount: 0,
  deliveryPrice: 'Bepul'
})

const formatPrice = (val: number) => val.toLocaleString('uz-UZ')

const finalTotal = computed(() => {
  return props.totalPrice - props.discount - props.promoDiscount
})
</script>

<template>
  <div class="p-6 rounded-[20px] bg-white space-y-4">
    <div class="relative">
      <input
        type="text"
        disabled
        placeholder="Promokod"
        class="w-full h-12 px-4 bg-[#F8F8F8] rounded-2xl border-none focus:ring-1 focus:ring-black outline-none text-sm placeholder:text-gray"
      >
    </div>

    <div class="space-y-4 pt-2">
      <div class="flex justify-between text-gray">
        <span>Mahsulotlar, {{ totalItems }} dona</span>
        <span class="font-medium">{{ formatPrice(totalPrice) }} so’m</span>
      </div>

      <div
        v-if="discount > 0"
        class="flex justify-between text-gray"
      >
        <span>Chegirma</span>
        <span class="font-medium">-{{ formatPrice(discount) }} so’m</span>
      </div>

      <div
        v-if="promoDiscount > 0"
        class="flex justify-between text-gray"
      >
        <span>Promokod (SAVE10)</span>
        <span class="font-medium">-{{ formatPrice(promoDiscount) }} so’m</span>
      </div>

      <div class="flex justify-between text-gray">
        <span>Yetkazib berish narxi</span>
        <span class="font-medium">{{ typeof deliveryPrice === 'number' ? formatPrice(deliveryPrice) + ' so’m' : deliveryPrice }}</span>
      </div>
    </div>

    <div class="flex justify-between items-center bg-white">
      <span class="text-xl font-bold">Jami</span>
      <span class="text-xl font-bold">{{ formatPrice(finalTotal) }} so’m</span>
    </div>
  </div>
</template>
