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
  <div class="p-6 rounded-[24px] bg-white border border-neutral-100 shadow-sm space-y-4">
    <div class="relative">
      <input
        type="text"
        placeholder="Promokod"
        class="w-full h-12 px-4 bg-[#F8F8F8] rounded-2xl border-none focus:ring-1 focus:ring-black outline-none text-sm placeholder:text-gray"
      >
    </div>

    <div class="space-y-3 pt-2">
      <div class="flex justify-between text-gray text-sm">
        <span>Mahsulotlar, {{ totalItems }} dona</span>
        <span>{{ formatPrice(totalPrice) }} so’m</span>
      </div>
      
      <div v-if="discount > 0" class="flex justify-between text-gray text-sm">
        <span>Chegirma</span>
        <span class="text-red-500">-{{ formatPrice(discount) }} so’m</span>
      </div>

      <div v-if="promoDiscount > 0" class="flex justify-between text-gray text-sm">
        <span>Promokod (SAVE10)</span>
        <span class="text-red-500">-{{ formatPrice(promoDiscount) }} so’m</span>
      </div>

      <div class="flex justify-between text-gray text-sm">
        <span>Yetkazib berish narxi</span>
        <span class="text-gray">{{ typeof deliveryPrice === 'number' ? formatPrice(deliveryPrice) + ' so’m' : deliveryPrice }}</span>
      </div>
    </div>

    <div class="pt-4 border-t border-neutral-100 flex justify-between items-center bg-white">
      <span class="text-lg font-bold">Jami</span>
      <span class="text-xl font-extrabold">{{ formatPrice(finalTotal) }} so’m</span>
    </div>
  </div>
</template>
