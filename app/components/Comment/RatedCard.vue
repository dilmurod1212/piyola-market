<script setup lang="ts">
// Component logic here if needed
</script>

<template>
  <div class="p-4 bg-tima-50 rounded-[20px] w-full flex gap-4">
    <div class="flex-shrink-0">
      <NuxtImg
        class="w-[100px] h-[133px] object-cover rounded-xl"
        src="https://api.timauzbekistan.uz/storage/2026/01/14/71ZGcsLLmMmRlYUi6zpm9Kv6268cyF0GNuyOjqCd.avif"
        alt="product-image"
      />
    </div>
    <div class="space-y-3">
      <h2 class="text-sm font-semibold">
        Mahsulot sizga yoqdimi?
      </h2>

      <div class="flex gap-3 items-center">
        <div class="flex gap-0.5">
          <UIcon
            v-for="item in 5"
            :key="`star-${item}`"
            name="i-lucide-star"
          />
        </div>

        <div class=" text-gray text-sm">
          <span class=" ">05/05/2025</span>
        </div>
      </div>
      <p class="text-sm">
        Afzalliklari: <span class="ml-4">{{ 'Razmeri mos keldi zo’r ekan' }}</span>
      </p>
      <p class="text-sm">
        Kamchiliklari: <span class="ml-4">{{ 'Kamchiliklari yo’q' }}</span>
      </p>
      <div class="flex gap-2">
        <NuxtImg
          v-for="item in 4"
          :key="`comment-img-${item}`"
          src="https://api.timauzbekistan.uz/storage/2026/01/14/71ZGcsLLmMmRlYUi6zpm9Kv6268cyF0GNuyOjqCd.avif"
          class="w-12 h-16 rounded-lg object-cover"
        />
      </div>
    </div>
  </div>
</template>
