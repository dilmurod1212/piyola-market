<script setup lang="ts">
import type { CheckoutPayload } from '~/types/cart.types'

const props = defineProps<{ payload: CheckoutPayload }>()
const { payload } = toRefs(props)
const { t } = useI18n()
</script>

<template>
  <UModal
    :title="t('common.checkout')"
    :ui="{
      content: 'max-w-[488px]',
      body: 'pt-0!'

    }"
  >
    <template #body>
      <CheckoutForm :payload="payload" />
    </template>
  </UModal>
</template>
