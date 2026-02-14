<script setup lang="ts">
import type { IAddress } from '~/types/other.types'

const { t } = useI18n()

defineProps<{
  addressList: IAddress[]
}>()
const emits = defineEmits(['close'])
const addressId = ref<number | null>(null)

const onSelect = async () => {
  emits('close', addressId.value)
}
</script>

<template>
  <UDrawer>
    <template #content>
      <UContainer
        class="pb-4 sm:pb-6 min-h-[40vh] flex flex-col gap-3"
      >
        <!-- Title -->
        <h2 class="text-xl font-semibold mt-2">
          {{ t('profile.saved_addresses') }}
        </h2>
        <URadioGroup
          v-model="addressId"
          color="primary"
          class="grow"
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

        <AppButton
          :disabled="!addressId"
          size="md"
          :label="t('profile.select')"
          block
          @click="onSelect"
        />
      </UContainer>
    </template>
  </UDrawer>
</template>
