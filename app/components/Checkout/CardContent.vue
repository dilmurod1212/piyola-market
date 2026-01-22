<script setup lang="ts">
</script>

<template>
  <div>
    <USeparator
      type="dashed"
      class="px-4"
    />
    <div class=" bg-[#F6F6F9] p-4">
      <div>
        <h3 class=" font-semibold ">
          Buyurtma tarkibi
        </h3>
        <div class="my-4">
          <NuxtImg class="w-14 h-[75px] rounded-xl border border-[#8F8FA1] object-cover size-full" />
        </div>
        <div class="flex items-center gap-2 ">
          <span class="text-sm font-normal leading-5 ">6 ta mahsulot</span>
          <span class="w-1 h-1 rounded-full bg-[#8F8FA1] inline-block" />
          <span class="text-sm font-normal leading-5 ">156 980 so’m</span>
        </div>
      </div>
      <USeparator
        type="dashed"
        class="my-4"
      />
      <div class="">
        <h3 class=" font-semibold  mb-4">
          Yetkazib berish
        </h3>

        <div class="space-y-4 text-sm">
          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Yetkazib berish manzili:
            </span>
            <span>
              Toshkent sh., Yangihayot tumani, Yangi chashtepa massiv, 19-uy
            </span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Buyurtmani qabul qiluvchi:
            </span>
            <span>Saidalixon Sobirov</span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Telefon raqami:
            </span>
            <span>+998 93 908 70 85</span>
          </div>
        </div>
      </div>

      <USeparator
        type="dashed"
        class="my-4"
      />
      <div class="">
        <h3 class=" font-semibold  mb-4">
          To'lovlar
        </h3>

        <div class="space-y-4 text-sm">
          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              To'lov usuli:
            </span>
            <span>Muddati to'lov</span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              Oylik to'lov:
            </span>
            <span>6 980 so'mdan × 24 oy</span>
          </div>

          <div class="flex">
            <span class="text-[#8F8FA1] w-1/3 font-normal  shrink-0">
              {{ $t('checkout.delivery_price') }}:
            </span>
            <span class="text-green-600 font-normal">Bepul</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
