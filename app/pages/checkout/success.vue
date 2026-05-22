<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const authStore = useAuthStore()

const items = ref([
  { label: t('order_success.breadcrumb_home'), to: localePath('/') },
  { label: t('order_success.breadcrumb_checkout') }
])

definePageMeta({
  layoutProps: {
    showMobileHeader: false
  }
})

useSeoMeta({
  title: () => t('order_success.order_success_title'),
  robots: 'noindex, nofollow'
})

const goToOrder = () => {
  if (!authStore.user) {
    authStore.pendingAction = 'order'
    authStore.openModal()
  } else navigateTo(localePath('/profile/orders'))
}
</script>

<template>
  <div class="min-h-[calc(100dvh-71px)] md:min-h-screen bg-muted py-4 md:py-6 md:rounded-2xl max-md:flex justify-center items-center">
    <UContainer class="max-md:bg-white py-4 sm:py-6 md:py-0 rounded-2xl">
      <div class="mb-5">
        <AppBreadcrumbs
          class="max-md:hidden "
          :items="items"
        />
      </div>

      <div
        id="success_form"
        class="max-w-195 w-full mx-auto bg-white sm:p-8 md:p-10 lg:p-12 rounded-[20px]"
      >
        <div class="w-[93px] h-[92px] rounded-full bg-[#308D1D] flex justify-center items-center mx-auto">
          <UIcon
            name="i-heroicons-check"
            class="text-white text-[54px] font-bold"
          />
        </div>
        <div class="max-w-131.5 w-full mt-5 mx-auto flex flex-col items-center text-center">
          <h2 class="text-xl md:text-2xl font-semibold mb-3">
            {{ $t('order_success.order_success_title') }}
          </h2>
          <p class="leading-6">
            {{ $t('order_success.order_success_description') }}
          </p>
        </div>
        <div class="mt-5 flex max-md:flex-col gap-3 sm:gap-5">
          <UButton
            :label="$t('order_success.go_orders')"
            class="rounded-2xl h-12 bg-secondary-500"
            variant="ghost"
            block
            @click="goToOrder"
          />
          <UButton
            :label="$t('order_success.continue_shopping')"
            class="rounded-2xl h-12"
            :to="localePath('/')"
            block
          />
        </div>
      </div>
    </UContainer>
  </div>
</template>
