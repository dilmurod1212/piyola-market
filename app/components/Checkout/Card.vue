<script setup lang="ts">
const value = ref(1)
</script>

<template>
  <div class="rounded-[20px] p-4 bg-tima-50 flex gap-4">
    <div>
      <UCheckbox size="xl" />
    </div>
    <div class="flex gap-3 flex-2">
      <NuxtImg class="w-[100px] h-[133px] rounded-xl" />
      <div class="flex flex-col justify-between">
        <div class="space-y-2">
          <div class="flex justify-between items-start gap-4">
            <h2 class="text-sm leading-5 font-normal lg:max-w-3/5">
              Silikon shippaklar, hammom, sauna, basseyn, SPA uchun, erkaklar va ayollar uchun, Xitoy
            </h2>
            <div class="flex flex-shrink-0">
              <UButton variant="link">
                <i class="icon-heart" />
              </UButton>
              <UButton variant="link">
                <i class="icon-order" />
              </UButton>
            </div>
          </div>
          <div class="flex gap-4 text-gray text-sm font-normal leading-5">
            <p>Rangi: Jigarrang</p>
            <p>O’lchami: 43</p>
          </div>
        </div>
        <div class="flex items-center justify-between md:justify-end gap-6">
          <h2 class="text-lg font-bold flex-shrink-0">
            798 000 so‘m
          </h2>
          <UInputNumber
            v-model="value"
            :max="20"
            :min="1"
            variant="none"
            :ui="{ base: 'bg-[#EAEAEA] max-w-[120px] rounded-xl' }"
            color="neutral"
          />
        </div>
      </div>
    </div>
  </div>
</template>
