<script setup lang="ts">
import type { IAddress } from '~/types/other.types'

const { t } = useI18n()

const props = defineProps<{
  addressList: IAddress[]
}>()
const emits = defineEmits(['close'])
const addressId = ref<number | null>(null)

const onSelect = async () => {
  emits('close', addressId.value)
}
</script>

<template>
  <UModal
    :title="t('profile.saved_addresses')"
    :ui="{
      content: 'max-w-[476px] rounded-3xl divide-none',
      title: 'text-2xl font-semibold',
      body: 'py-0!',
      close: 'rounded-full'
    }"
  >
    <template #body>
      <URadioGroup
        v-model="addressId"
        color="primary"
        class="py-3"
        variant="card"
        value-key="id"
        :items="addressList"
        :ui="{
          item: 'rounded-2xl border-transparent border-2 bg-gray-50 justify-between items-center p-4 pl-2',
          fieldset: 'gap-4',
          container: 'pl-2'
        }"
      >
        <template #label="{ item }">
          <div class="flex items-center gap-1">
            <h3>{{ item.name }}</h3>
          </div>
        </template>
      </URadioGroup>
    </template>
    <template #footer>
      <AppButton
        :disabled="!addressId"
        size="md"
        :label="t('profile.select')"
        block
        @click="onSelect"
      />
    </template>
  </UModal>
</template>
