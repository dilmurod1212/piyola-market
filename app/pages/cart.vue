<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'

const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Basket' }
])
</script>

<template>
  <div class="bg-muted h-full py-6">
    <UContainer>
      <div class="mb-5">
        <Breadcrumbs
          v-bind="{ items }"
        />
      </div>
      <div class="flex gap-5">
        <div
          class="p-6 rounded-3xl bg-secondary-50 w-full"
        >
          <h2 class="text-xl font-bold">
            Savat
            <span class="text-gray text-sm font-medium ml-2 leading-5">2 ta mahsulot</span>
          </h2>
          <div class="mt-4 flex gap-4 items-center">
            <UCheckbox
              size="xl"
              label="Barcha mahsulotlarni tanlash"
            />
            <span class="text-gray text-sm font-medium leading-5">1 ta mahsulot tanlandi</span>
          </div>
          <USeparator class="my-4" />
          <div>
            <CheckoutCard />
          </div>
        </div>
        <div
          class="p-6 rounded-3xl bg-secondary-50 lg:w-[400px] flex-shrink-0"
        />
      </div>
    </UContainer>
  </div>
</template>
