<script setup lang="ts">
const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Checkout' }
])
</script>

<template>
  <div class="min-h-screen bg-muted py-4 md:py-6 ">
    <UContainer>
      <AppBreadcrumbs
        :items="items"
      />
      <div class="max-w-195 w-full mx-auto mt-5 bg-secondary-50 p-6 sm:p-8 md:10 lg:p-12 rounded-[20px]">
        <div class="w-[93px] h-[92px] rounded-full bg-[#308D1D] flex justify-center items-center mx-auto">
          <UIcon
            name="i-heroicons-check"
            class="text-white text-[54px] font-bold"
          />
        </div>
        <div class="max-w-131.5 w-full mt-5 mx-auto">
          <div class="flex flex-col items-center">
            <h2 class="text-2xl font-semibold mb-3 text-center">
              Buyurtmangiz muvofaqqiyatli rasmiylashtirildi!
            </h2>
            <p class="leading-6 text-center">
              Buyurtmangiz 3-5 kun ichida manzilingizga yetkaziladi
            </p>
          </div>
          <div class="mt-5 flex gap-3 sm:gap-5">
            <UButton
              label="Buyurtmalarga o‘tish"
              class="rounded-2xl h-12 bg-secondary-500"
              variant="ghost"
              to="/profile/orders"
              block
            />
            <UButton
              label="Xaridni davom ettirish"
              class="rounded-2xl h-12"
              color="neutral"
              to="/"
              block
            />
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
