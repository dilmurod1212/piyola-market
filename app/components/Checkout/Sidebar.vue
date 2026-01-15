<script setup lang="ts">
const emits = defineEmits<{
  (e: 'submit'): void
}>()

const promoCode = defineModel('promocode')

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
          <span>Mahsulotlar, 1 dona</span>
          <span>798 000 so’m</span>
        </div>
        <div class="text-gray flex justify-between items-center">
          <span>Chegirma</span>
          <span>-74 800 so’m</span>
        </div>
        <div class="text-gray flex justify-between items-center">
          <span>Promokod (SAVE10)</span>
          <span>-79 800 so’m</span>
        </div>
        <div class="text-gray flex justify-between items-center">
          <span>Yetkazib berish narxi</span>
          <span>Bepul</span>
        </div>
      </div>
      <div class=" flex justify-between items-center font-bold text-xl">
        <p>Jami</p>
        <p>643 400 so’m</p>
      </div>
    </div>
    <UButton
      color="neutral"
      class="w-full justify-center  bg-black! text-white rounded-2xl h-12 text-base mt-4"
      size="lg"
      trailing-icon="i-lucide-arrow-right"
      @click="handleClick"
    >
      To’lov sahifasiga o’tish
    </UButton>
  </div>
</template>
