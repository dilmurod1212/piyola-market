<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import * as z from 'zod'
import { useWindowSize } from '@vueuse/core'

interface Address {
  id: number
  user_id: number
  name: string
  created_at: string
  updated_at: string
}

const { t } = useI18n()
const toast = useToast()

type Schema = z.output<typeof schema>
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
const addressList = ref<Address[]>([])
const isOpen = ref(false)
const isLoading = ref(false)
const selectedId = ref<number | null>(null)
const loadIds = ref<Set<number>>(new Set())

const state = reactive({
  address: ''
})
const schema = z.object({

  address: z
    .string({ message: t('profile.errors.address_required') })
    .min(5, t('profile.errors.address_min'))
})
onMounted(() => {
  getAddressList()
})

watch(() => isOpen.value, (value) => {
  if (!value) {
    state.address = ''
    selectedId.value = null
  }
})
const handleEdit = async (id: number) => {
  isOpen.value = true
  selectedId.value = id
  state.address = addressList.value.find(address => address.id === id)?.name || ''
}

const getAddressList = async () => {
  try {
    const data = await useApi('v1/_c/addresses')
    addressList.value = data
  } catch (e) {
    console.error(e)
  }
}
const deleteAddress = async (id: number) => {
  try {
    loadIds.value.add(id)
    const res = await useApi(`v1/_c/addresses/${id}`, { method: 'delete' })
    toast.add({
      title: res.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    getAddressList()
  } catch (e) {
    console.error(e)
  } finally {
    loadIds.value.delete(id)
  }
}
const editAddress = async () => {
  try {
    isLoading.value = true
    const res = await useApi(`v1/_c/addresses/${selectedId.value}`, { method: 'put', body: { name: state.address } })
    toast.add({
      title: res.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    getAddressList()
    isOpen.value = false
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  if (selectedId.value) {
    editAddress()
    return
  }
  const { data } = event
  try {
    isLoading.value = true
    const res = await useApi('v1/_c/addresses', { method: 'post', body: { name: data.address } })
    toast.add({
      title: res.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    getAddressList()
    isOpen.value = false
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div>
    <div class="flex-center-between mb-4">
      <h2 class="text-xl font-bold">
        {{ t('profile.saved_addresses') }}
      </h2>
      <UButton
        v-if="!isMobile"
        class="rounded-xl px-4"
        size="xl"
        :variant="'soft'"
        color="neutral"
        :label="t('profile.add_new_address')"
        @click="isOpen = true"
      />
    </div>
    <div v-if="addressList.length">
      <p
        v-if="!isMobile"
        class="mb-1 font-medium"
      >
        {{ $t('profile.address_name') }}
      </p>
      <div
        class="space-y-4"
      >
        <div
          v-for="item in addressList"
          :key="item.id"
          class="flex justify-between items-start gap-2 rounded-2xl bg-gray-50 p-3 md:p-4 md:py-2.5"
        >
          <p class="">
            {{ item.name }}
          </p>
          <div class="flex-y-center">
            <UButton
              variant="ghost"
              class="text-[#767F8C]"
              icon="i-heroicons-solid-pencil-square"
              size="md"
              @click="handleEdit(item.id)"
            />
            <UButton
              variant="ghost"
              class="text-[#767F8C]"
              icon="i-heroicons-solid-trash"
              size="md"
              :loading="loadIds.has(item.id)"
              @click="deleteAddress(item.id)"
            />
          </div>
        </div>
      </div>
    </div>
    <div
      v-else
      class="p-6 flex-center rounded-xl bg-muted"
    >
      <p class=" font-medium">
        {{ t('profile.no_saved_addresses') }}
      </p>
    </div>
    <UButton
      v-if="isMobile"
      block
      class="rounded-xl mt-4 h-12 font-bold"
      :variant="'soft'"
      size="xl"
      color="neutral"
      :label="t('profile.add_new_address')"
      @click="isOpen = true"
    />
    <!--    <UFormField -->
    <!--      :label="$t('profile.address_name')" -->
    <!--      name="address" -->
    <!--      :ui="{ label: 'text-base' }" -->
    <!--    > -->
    <!--      <UInput -->
    <!--        class="w-full" -->
    <!--        variant="none" -->
    <!--        :placeholder="$t('profile.address_name')" -->
    <!--        :ui="{ base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }" -->
    <!--      /> -->
    <!--    </UFormField> -->
    <UModal
      v-model:open="isOpen"
      :title="selectedId ? t('profile.edit_address') : t('profile.add_new_address')"
      :ui="{
        content: 'sm:max-w-[480px] rounded-[24px] divide-none'

      }"
    >
      <template #body>
        <UForm
          class="w-full"
          :schema="schema"
          :state="state"
          @submit="onSubmit"
        >
          <CheckoutFormInput
            v-model="state.address"
            :label="$t('profile.address_name')"
            name="address"
          />
          <AppButton
            :loading="isLoading"
            type="submit"
            class="mt-6"
            block
          >
            {{ t('common.save') }}
          </AppButton>
        </UForm>
      </template>
    </UModal>
  </div>
</template>
