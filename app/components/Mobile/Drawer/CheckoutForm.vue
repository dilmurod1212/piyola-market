<script setup lang="ts">
import type { CheckoutPayload } from '~/types/cart.types'

const props = defineProps<{ payload: CheckoutPayload }>()
const { payload } = toRefs(props)
const { t } = useI18n()
</script>

<template>
  <UDrawer>
    <template #content>
      <UContainer
        class="pb-4 sm:pb-6 flex flex-col gap-3"
      >
        <!-- Title -->
        <h2 class="text-xl font-semibold mt-2">
          {{ t('profile.saved_addresses') }}
        </h2>
        <CheckoutForm :payload="payload" />
      </UContainer>
    </template>
  </UDrawer>
</template>
