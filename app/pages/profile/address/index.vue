<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useWindowSize } from '@vueuse/core'
import CheckoutSelectDrawer from '~/components/Checkout/SelectDrawer.vue'
import type { District, Region } from '~/types/common.types'
import { CommonService } from '~/services/common.api'
import type { IAddress } from '~/types/other.types'

const route = useRoute()
const { t } = useI18n()
const toast = useToast()
const localePath = useLocalePath()
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)

type Schema = z.output<typeof schema>

definePageMeta({
  middleware: ['checker'],
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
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

const regions = ref<Region[]>([])
const districts = ref<District[]>([])
const addressId = computed(() => route.query.id)
const state = reactive<Partial<Schema>>({
  region: undefined,
  district: undefined,
  address: undefined
})

const isOpenConfirm = ref<boolean>(false)
const isLoading = ref<boolean>(false)
const loadingDelete = ref<boolean>(false)
const checkoutForm = useTemplateRef('checkoutForm')
const errors = computed(() => checkoutForm.value?.errors)
const regionError = computed((): boolean => !!errors.value?.some(error => error.name === 'region'))
const districtError = computed((): boolean => !!errors.value?.some(error => error.name === 'district'))

useSeoMeta({
  title: t('common.address')
})

onMounted(() => {
  if (route.query.id) getAddressList()
  getRegions()
})

watch(() => [state.region, state.district], ([region, district]) => {
  if (region) checkoutForm.value?.clear('region')
  if (district) checkoutForm.value?.clear('district')
}, { flush: 'post' })
watch(() => isMobile.value, (value) => {
  if (!value) navigateTo(localePath('/profile/info'))
})
watch(() => state.region, async (newRegionId) => {
  if (newRegionId) {
    try {
      // loadingUrls.value.add('get-region')
      const res = await CommonService.getDistricts(Number(newRegionId))
      districts.value = res

      const currentDistrictExists = res.find(d => String(d.id) === String(state.district))
      if (!currentDistrictExists) {
        state.district = undefined
      }
    } catch (error) {
      console.error(error)
    } finally {
      // loadingUrls.value.delete('get-region')
    }
  } else {
    districts.value = []
    state.district = undefined
  }
})
const getAddressList = async () => {
  try {
    const addressList = await useApi<IAddress[]>('v1/_c/addresses')
    if (addressList.length > 0) {
      const address = addressList.find(d => String(d.id) === String(addressId.value))
      state.address = address?.name
      state.district = address?.district_id
      state.region = address?.region_id
    }
  } catch (e) {
    console.error(e)
  }
}
const getRegions = async () => {
  try {
    regions.value = await CommonService.getRegions()
  } catch (e) {
    console.error(e)
  }
}
const deleteAddress = async () => {
  try {
    loadingDelete.value = true
    const res = await useApi(`v1/_c/addresses/${addressId.value}`, { method: 'delete' })
    toast.add({
      title: res.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    isOpenConfirm.value = false
    navigateTo(localePath('/profile/info'))
  } catch (e) {
    console.error(e)
  } finally {
    loadingDelete.value = false
  }
}
const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  const { data } = event
  try {
    isLoading.value = true
    const payload = {
      name: data.address,
      region_id: data.region,
      district_id: data.district
    }
    let res
    if (addressId.value) {
      res = await useApi(`v1/_c/addresses/${addressId.value}`, { method: 'put', body: payload })
    } else {
      res = await useApi('v1/_c/addresses', { method: 'post', body: payload })
    }
    toast.add({
      title: res?.message || t('common.success'),
      color: 'success',
      icon: 'i-heroicons-solid-check-circle'
    })
    navigateTo(localePath('/profile/info'))
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="bg-gray-50 min-h-dvh flex flex-col">
    <MobilePageHeader
      :title="addressId ? t('profile.edit_address') : t('profile.add_new_address') "
    >
      <template #left>
        <UButton
          icon="i-lucide-arrow-left"
          size="xl"
          class="rounded-full bg-muted"
          variant="ghost"
          :to="localePath('/profile/info')"
        />
      </template>
      <template
        v-if="addressId"
        #right
      >
        <UButton
          icon="i-heroicons-solid-trash"
          size="xl"
          class="rounded-full bg-muted text-gray"
          variant="ghost"
          @click="isOpenConfirm = true"
        />
      </template>
    </MobilePageHeader>
    <UContainer class="p-4 sm:p-6 rounded-3xl bg-white h-full grow flex flex-col justify-between">
      <UForm
        ref="checkoutForm"
        class="w-full space-y-4"
        :schema="schema"
        :state="state"
        @submit="onSubmit"
      >
        <UFormField
          name="region"
          :label="$t('checkout.region')"
          class="max-md:col-span-2"
          :ui="{ label: 'text-base' }"
        >
          <CheckoutSelectDrawer
            v-model="state.region"
            :error="regionError"
            name="region"
            :items="regions"
            :title="$t('checkout.region')"
            :placeholder="$t('checkout.region_placeholder')"
          />
        </UFormField>

        <UFormField
          name="district"
          :label="$t('checkout.district')"
          class="max-md:col-span-2"
          :ui="{ label: 'text-base' }"
        >
          <CheckoutSelectDrawer
            v-model="state.district"
            :error="districtError"
            name="district"
            :items="districts"
            :title="$t('checkout.district')"
            :placeholder="$t('checkout.district_placeholder')"
            :disabled="!state.region"
          />
        </UFormField>
        <CheckoutFormInput
          v-model="state.address"
          :label="$t('common.address')"
          name="address"
        />
      </UForm>
    </UContainer>
    <UContainer class="flex justify-end bg-white mt-2 w-full p-4 sm:p-6">
      <AppButton
        type="submit"
        size="md"
        :loading="isLoading"
        :label="$t('profile.save')"
        class="max-md:w-full"
        @click="checkoutForm?.submit()"
      />
    </UContainer>
    <AppConfirmModal
      v-model:open="isOpenConfirm"
      :confirm-text="t('profile.yes_delete')"
      :loading="loadingDelete"
      :title="t('profile.confirm_delete_address')"
      @confirm="deleteAddress"
    />
  </div>
</template>
