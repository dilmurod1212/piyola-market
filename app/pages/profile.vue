<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'

definePageMeta({
  middleware: ['checker']
})
const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Orders' }
])
</script>

<template>
  <div class="bg-[#F6F6F9] py-6 h-max">
    <UContainer>
      <div class="pb-5">
        <Breadcrumbs
          v-bind="{ items }"
        />
      </div>
      <div class="flex gap-5">
        <ProfileSidebar />
        <div class="p-4 md:p-6 rounded-3xl bg-secondary-50 w-full">
          <NuxtPage />
        </div>
      </div>
    </UContainer>
  </div>
</template>
