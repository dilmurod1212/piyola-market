<script setup lang="ts">

</script>

<template>
  <UCollapsible class="flex flex-col rounded-xl overflow-hidden w-full">
    <div class="p-4 bg-[#F6F6F9] flex justify-between items-center group">
      <div class="space-y-0.5 ">
        <h4 class="leading-6 text-black">
          Buyurtma №123456
          <span class="text-sm font-normal text-black/40">26 окт. 2024 г. 13:12</span>
        </h4>
        <UBadge
          variant="outline"
          class="rounded-full"
        >
          Yetkazilmoqda
        </UBadge>
      </div>
      <div class="space-y-0.5">
        <p class="leading-5 text-[#8F8FA1] text-sm font-normal m-0">
          Buyurtma narxi
        </p>
        <h4 class="leading-6 text-black">
          159 980 so’m
        </h4>
      </div>
      <div class="flex justify-center items-center">
        <UButton
          color="neutral"
          variant="link"
          trailing-icon="i-lucide-chevron-down"
          :ui="{
            trailingIcon:
              'group-data-[state=open]:rotate-180 transition-transform duration-200 text-black text-2xl'
          }"
        />
      </div>
    </div>

    <template #content>
      <OrdersCardContent />
    </template>
  </UCollapsible>
</template>
