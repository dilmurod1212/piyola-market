<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import * as z from 'zod'
import { useWindowSize } from '@vueuse/core'
import { CommonService } from '~/services/common.api'
import type { District, Region } from '~/types/common.types'
import type { IAddress } from '~/types/other.types'

interface IFormState {
  address: string
  region: number | undefined
  district: number | undefined
}

const { t } = useI18n()
const toast = useToast()
const localePath = useLocalePath()

type Schema = z.output<typeof schema>
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
const addressList = ref<IAddress[]>([])
const isOpen = ref(false)
const isOpenConfirm = ref(false)
const isLoading = ref(false)
const selectedId = ref<number | null>(null)
const loadIds = ref<Set<number>>(new Set())
const loadingUrls = ref<Set<string>>(new Set())

const regions = ref<Region[]>([])
const districts = ref<District[]>([])
const state = reactive<IFormState>({
  address: '',
  region: undefined,
  district: undefined
})
const schema = z.object({

  region: z
    .union([z.string(), z.number()], { message: t('checkout.errors.region_required') }),

  district: z
    .union([z.string(), z.number()], { message: t('checkout.errors.district_required') }),

  address: z
    .string({ message: t('checkout.errors.address_required') })
    .min(5, t('checkout.errors.address_min'))
})
onMounted(() => {
  getAddressList()
  getRegions()
})

watch(() => isOpen.value, (value) => {
  if (!value) {
    clearData()
  }
})
watch(() => state.region, async (newRegionId) => {
  if (newRegionId) {
    try {
      loadingUrls.value.add('get-region')
      const res = await CommonService.getDistricts(Number(newRegionId))
      districts.value = res

      const currentDistrictExists = res.find(d => String(d.id) === String(state.district))
      if (!currentDistrictExists) {
        state.district = undefined
      }
    } catch (error) {
      console.error(error)
    } finally {
      loadingUrls.value.delete('get-region')
    }
  } else {
    districts.value = []
    state.district = undefined
  }
})
const clearData = () => {
  state.address = ''
  state.region = undefined
  state.district = undefined
  selectedId.value = null
}
const getRegions = async () => {
  try {
    regions.value = await CommonService.getRegions()
  } catch (e) {
    console.error(e)
  }
}
const getAddressName = async (address: IAddress) => {
  const { name, region_id, district_id } = address
  try {
    const res = await CommonService.getDistricts(Number(region_id))
    const currentDistrict = res.find(district => district.id === district_id)
    const currentRegion = regions.value.find(region => region.id === region_id)
    console.log(`${currentRegion?.name}, ${currentDistrict?.name}, ${name}`)
    return `${currentRegion}, ${currentDistrict}, ${name}`
  } catch (e) {
    console.error(e)
  }
}
const handleEdit = async (address: IAddress) => {
  if (isMobile.value) {
    navigateTo({ path: localePath(`/profile/address`), query: { id: address.id } })
  } else {
    isOpen.value = true
    selectedId.value = address.id
    state.address = address.name
    state.region = address.region_id
    state.district = address.district_id
  }
}
const handleDelete = async (id: number) => {
  isOpenConfirm.value = true
  selectedId.value = id
}
const getAddressList = async (showLoading?: boolean = true) => {
  try {
    if (showLoading)
      loadingUrls.value.add('get-address-list')
    addressList.value = await useApi('v1/_c/addresses')
  } catch (e) {
    console.error(e)
  } finally {
    if (showLoading)
      loadingUrls.value.delete('get-address-list')
  }
}
const deleteAddress = async (id: number) => {
  try {
    loadingUrls.value.add('delete-address')
    const res = await useApi(`v1/_c/addresses/${id}`, { method: 'delete' })
    toast.add({
      title: res.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    isOpenConfirm.value = false
    getAddressList(false)
  } catch (e) {
    console.error(e)
  } finally {
    loadingUrls.value.delete('delete-address')
  }
}
const editAddress = async () => {
  try {
    isLoading.value = true
    const payload = {
      name: state.address,
      region_id: state.region,
      district_id: state.district
    }
    const res = await useApi(`v1/_c/addresses/${selectedId.value}`, { method: 'put', body: payload })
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
    const payload = {
      name: data.address,
      region_id: data.region,
      district_id: data.district
    }
    const res = await useApi('v1/_c/addresses', { method: 'post', body: payload })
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
const openCreateModal = () => {
  clearData()
  isOpen.value = true
}
</script>

<template>
  <div>
    <div class="flex-center-between mb-4">
      <h2 class="text-xl font-bold">
        {{ t('profile.saved_addresses') }}
      </h2>
      <UButton
        v-if="!isMobile && addressList.length"
        class="rounded-xl px-4"
        size="xl"
        :variant="'soft'"
        color="neutral"
        :label="t('profile.add_new_address')"
        @click="isOpen = true"
      />
    </div>
    <div>
      <div
        class="space-y-4"
      >
        <div
          v-for="item in addressList"
          :key="item.id"
        >
          <p
            v-if="!isMobile"
            class="mb-1 font-medium"
          >
            {{ $t('profile.address_name') }}
          </p>
          <div

            class="flex justify-between gap-2 rounded-2xl bg-gray-50 p-3 md:p-4 md:py-2.5"
          >
            <p class="my-auto">
              {{ item.name }}
            </p>
            <div class="flex-y-center">
              <UButton
                variant="ghost"
                class="text-[#767F8C]"
                icon="i-heroicons-solid-pencil-square"
                size="md"
                @click="handleEdit(item)"
              />
              <UButton
                variant="ghost"
                class="text-[#767F8C]"
                icon="i-heroicons-solid-trash"
                size="md"
                :loading="loadIds.has(item.id)"
                @click="handleDelete(item.id)"
              />
            </div>
          </div>
        </div>
        <div
          v-if="loadingUrls.has('get-address-list')"
          class="space-y-4"
        >
          <USkeleton class="w-full h-14 rounded-2xl" />
        </div>
        <AppButton
          v-if="isMobile && addressList.length"
          size="md"
          block
          color="gray"
          :label="t('profile.add_new_address')"
          :to="localePath('/profile/address')"
        />
      </div>
    </div>
    <div
      v-if="!addressList.length && !loadingUrls.has('get-address-list')"
      class="mt-4 rounded-[20px] bg-[#F6F6F9] p-6 flex flex-col gap-3 items-center"
    >
      <div class="w-20 h-20 bg-white rounded-full flex-center">
        <UIcon
          name="i-heroicons-solid-map-pin"
          class="w-12 h-12 text-gray"
        />
      </div>
      <h2 class="text-lg md:text-xl font-semibold text-center">
        {{ t('profile.no_saved_addresses') }}
      </h2>
      <p
        v-if="!isMobile"
        class="text-sm font-normal max-w-md text-center"
      >
        {{ t('profile.add_delivery_address') }}
      </p>
      <UButton
        class="rounded-2xl h-12 px-6"
        size="xl"
        :block="isMobile"
        color="neutral"
        :label="t('profile.add_new_address')"
        @click="openCreateModal"
      />
    </div>
    <UModal
      v-model:open="isOpen"
      :title="selectedId ? t('profile.edit_address') : t('profile.add_new_address')"
      :ui="{
        content: 'sm:max-w-[575px] rounded-[24px] divide-none',
        title: 'text-2xl font-semibold',
        close: 'rounded-full'
      }"
    >
      <template #body>
        <div
          v-if="loadingUrls.has('get-region') && false"
        >
          <div class="flex w-full gap-6">
            <USkeleton class=" w-full h-12 rounded-2xl" />
            <USkeleton class=" w-full h-12 rounded-2xl" />
          </div>
          <USkeleton class="mt-6 w-full h-12 rounded-2xl" />
          <USkeleton class="mt-6 w-full h-12 rounded-2xl" />
        </div>
        <UForm
          class="w-full"
          :schema="schema"
          :state="state"
          @submit="onSubmit"
        >
          <div class="grid grid-cols-2 gap-6 mb-6">
            <!-- Region -->
            <UFormField
              name="region"
              :label="$t('checkout.region')"
              class="max-md:col-span-2"
              :ui="{ label: 'text-base' }"
            >
              <!-- Desktop: USelectMenu -->
              <USelectMenu
                v-model="state.region"
                :search-input="{
                  placeholder: $t('common.search')
                }"
                :items="regions"
                value-key="id"
                label-key="name.uz"
                :placeholder="$t('checkout.region_placeholder')"
                class="w-full"
                variant="none"
                :ui="{ base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
              />
            </UFormField>

            <!-- District -->
            <UFormField
              name="district"
              :label="$t('checkout.district')"
              class="max-md:col-span-2"
              :ui="{ label: 'text-base' }"
            >
              <!-- Desktop: USelectMenu -->
              <USelectMenu
                v-model="state.district"
                :items="districts"
                :search-input="{
                  placeholder: $t('common.search')
                }"
                value-key="id"
                label-key="name.uz"
                :placeholder="$t('checkout.district_placeholder')"
                class="w-full"
                :disabled="!state.region"
                variant="none"
                :ui="{ base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
              />
            </UFormField>
          </div>
          <CheckoutFormInput
            v-model="state.address"
            :label="$t('profile.address_name')"
            name="address"
          />
          <AppButton
            :loading="isLoading"
            type="submit"
            size="lg"
            class="mt-6 h-12!"
            block
          >
            {{ t('common.save') }}
          </AppButton>
        </UForm>
      </template>
    </UModal>
    <AppConfirmModal
      v-model:open="isOpenConfirm"
      :confirm-text="t('profile.yes_delete')"
      :loading="loadingUrls.has('delete-address')"
      :title="t('profile.confirm_delete_address')"
      @confirm="deleteAddress(selectedId)"
      @cancel="clearData"
    />
  </div>
</template>
