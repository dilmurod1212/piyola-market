<script setup lang="ts">
const emits = defineEmits<{
  (e: 'submit'): void
}>()



const props = defineProps<{
  loading?: boolean
  count: number
  subtotal: number
  discount: number
  total: number
  paymentType?: string
}>()

const promoCode = defineModel('promocode')

const buttonLabel = computed(() => {
  if (props.paymentType === 'installment_payment') {
    return 'Muddatli to’lovga rasmiylashtirish'
  }
  return 'To’lov sahifasiga o’tish'
})

const handleClick = () => {
  emits('submit')
}
</script>

<template>
  <div
    class=" lg:max-w-[400px] w-full flex-shrink-0 h-fit lg:sticky top-20"
  >
    <div class="p-4 md:p-6 rounded-3xl bg-secondary-50">
      <CheckoutFormInput
        v-model="promoCode"
        placeholder="Promokod"
      />
      <div class="space-y-4 my-4">
        <div class="text-gray flex justify-between items-center">
          <span>Mahsulotlar, {{ count }} dona</span>
          <span>{{ subtotal.toLocaleString('uz-UZ') }} so’m</span>
        </div>
        <div
          v-if="discount > 0"
          class="text-gray flex justify-between items-center"
        >
          <span>Chegirma</span>
          <span class="text-red-500">-{{ discount.toLocaleString('uz-UZ') }} so’m</span>
        </div>
        <!-- <div class="text-gray flex justify-between items-center">
          <span>Promokod (SAVE10)</span>
          <span>-79 800 so’m</span>
        </div> -->
        <div class="text-gray flex justify-between items-center">
          <span>Yetkazib berish narxi</span>
          <span class="text-primary-600">Bepul</span>
        </div>
      </div>
      <div class=" flex justify-between items-center font-bold text-xl">
        <p>Jami</p>
        <p>{{ total.toLocaleString('uz-UZ') }} so’m</p>
      </div>
    </div>
    <UButton
      color="neutral"
      class="w-full justify-center  bg-black! text-white rounded-2xl h-12 text-base mt-4"
      size="lg"
      trailing-icon="i-lucide-arrow-right"
      :loading="loading"
      @click="handleClick"
    >
      {{ buttonLabel }}
    </UButton>
  </div>
</template>
