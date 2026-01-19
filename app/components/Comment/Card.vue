<script setup lang="ts">
// Component logic here if needed
</script>

<template>
  <div class="p-4 bg-tima-50 rounded-[20px] w-full flex gap-4 cursor-pointer">
    <div class="flex-shrink-0">
      <NuxtImg
        class="w-[100px] h-full object-cover rounded-xl"
        src="https://api.timauzbekistan.uz/storage/2026/01/14/71ZGcsLLmMmRlYUi6zpm9Kv6268cyF0GNuyOjqCd.avif"
        alt="product-image"
      />
    </div>
    <div>
      <h2 class="text-base font-semibold  mb-1">
        Mahsulot sizga yoqdimi?
      </h2>

      <p class="text-sm font-normal mb-2 line-clamp-2">
        Silikon shippaklar, hammom, sauna, basseyn, SPA uchun, erkaklar va a...
      </p>

      <div class="flex items-center gap-3 mb-2 text-gray text-sm">
        <span class=" ">Rangi: Jigarrang</span>
        <span class=" ">O'lchami: 43</span>
      </div>

      <div class="flex gap-0.5">
        <UIcon
          v-for="item in 5"
          :key="`star-${item}`"
          name="i-lucide-star"
          class="text-[#D1D1D1]"
        />
      </div>
    </div>
  </div>
</template>
