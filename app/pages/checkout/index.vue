<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import * as z from 'zod'
import type { FormSubmitEvent, Form } from '@nuxt/ui'
import { useCheckout } from '~/composables/useCheckout'
import { useAuthStore } from '~/stores/auth'
import { OrderService } from '~/services/order.api'
import type { OrderPayload } from '~/types/order.types'
import type { CheckoutPayload } from '~/types/cart.types'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { CommonService } from '~/services/common.api'
import type { Region, District, PaymentProvider } from '~/types/common.types'
import CheckoutSelectDrawer from '~/components/Checkout/SelectDrawer.vue'
import { CartService } from '~/services/cart.api'
import { CheckoutAddressListModal, MobileDrawerAddressList } from '#components'
import type { IAddress } from '~/types/other.types'
import { useDiscountCalculator } from '~/composables/useDiscountCalculator'

const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smaller('md')
const { t, locale } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const router = useRouter()
const authStore = useAuthStore()
const { getCheckoutPayload, clearCheckoutPayload } = useCheckout()

type Schema = z.output<typeof schema>

const paymentProviders: Ref<PaymentProvider[]> = ref([])
const paymentTypeValues = [
  'click',
  'payme',
  'uzum',
  'uzum_bank'
] as const

const schema = z.object({
  fullName: z
    .string({ message: t('checkout.errors.name_required') })
    .min(3, t('checkout.errors.name_min')),

  region: z
    .union([z.string(), z.number()], { message: t('checkout.errors.region_required') }),

  district: z
    .union([z.string(), z.number()], { message: t('checkout.errors.district_required') }),

  // address: z
  //   .string({ message: t('checkout.errors.address_required') })
  //   .min(5, t('checkout.errors.address_min')),

  paymentType: z.enum(paymentTypeValues as unknown as [string, ...string[]], {
    message: () => ({ message: t('checkout.errors.payment_required') })
  })
})

const regionDrawerRef = ref<InstanceType<typeof CheckoutSelectDrawer> | null>(null)
const districtDrawerRef = ref<InstanceType<typeof CheckoutSelectDrawer> | null>(null)
const checkoutForm = ref<Form<Schema> | null>(null)
const errors = computed(() => checkoutForm.value?.errors)
const regionError = computed((): boolean => !!errors.value?.some(error => error.name === 'region'))
const districtError = computed((): boolean => !!errors.value?.some(error => error.name === 'district'))

const items = computed(() => [
  { label: t('header.home'), to: localePath('/') },
  { label: t('checkout.title') }
])

const state = reactive<Partial<Schema>>({
  fullName: undefined,
  region: undefined,
  district: undefined,
  address: undefined,
  paymentType: undefined
})

const regions = ref<Region[]>([])
const districts = ref<District[]>([])
const payload = ref<CheckoutPayload | null>(null)
const promoCode = ref<string | null>(null)
const addressList = ref<IAddress[]>([])
const totalDiscount = ref<number>(0)
const totalWithDiscount = ref<number>(0)
const totalPrice = ref<number>(0)

const totalItems = computed(() => payload.value?.items.reduce((acc, item) => acc + item.quantity, 0) || 0)
const subtotal = computed(() => payload.value?.items.reduce((acc, item) => {
  if (!item.product_sku) return acc + (Number(item.price) * item.quantity)
  return acc + (Number(item.product_sku.price) * item.quantity)
}, 0) || 0)
const discount = computed(() => subtotal.value - totalPrice.value)

const loading = ref(false)

watch(() => [state.region, state.district, state.address], ([region, district, address]) => {
  if (region) checkoutForm.value?.clear('region')
  if (district) checkoutForm.value?.clear('district')
  if (address?.length > 4) checkoutForm.value?.clear('address')
}, { flush: 'post' })
// Fetch districts when region is selected
watch(() => state.region, async (newRegionId) => {
  if (newRegionId) {
    try {
      const res = await CommonService.getDistricts(Number(newRegionId))
      districts.value = res

      const currentDistrictExists = res.find(d => String(d.id) === String(state.district))
      if (!currentDistrictExists) {
        state.district = undefined
      }
    } catch (error) {
    }
  } else {
    districts.value = []
    state.district = undefined
  }
})

definePageMeta({
  middleware: ['checker'],
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})

const title = computed(() => t('checkout.title'))
useSeoMeta({
  title: title,
  robots: 'noindex, nofollow'
})

onMounted(async () => {
  getAddressList()
  const data = getCheckoutPayload()
  if (!data || !data.items.length) {
    await router.push('/cart')
    return
  }
  payload.value = data
  const discountData = useDiscountCalculator(data.items)
  totalDiscount.value = discountData.totalDiscount.value
  totalPrice.value = discountData.totalPrice.value
  totalWithDiscount.value = discountData.totalWithDiscount.value

  // Fetch Regions
  regions.value = await CommonService.getRegions()

  const user = authStore.user
  if (user) {
    state.fullName = user.name || ''
    // state.address = user.address

    if (user.region_id) {
      state.region = user.region_id
      const dRes = await CommonService.getDistricts(user.region_id)
      districts.value = dRes
      if (user.district_id) {
        state.district = user.district_id
      }
    }
  }
  promoCode.value = data.promoCode as string
  if (data?.installment?.active) {
    state.paymentType = 'uzum'
  }
  try {
    paymentProviders.value = await CommonService.getPaymentProviders()
  } catch (e) {
    console.log(e)
  }
})
const getAddressList = async () => {
  try {
    addressList.value = await useApi('v1/_c/addresses')
  } catch (e) {
    console.error(e)
  }
}
async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!payload.value) return

  loading.value = true
  try {
    const selectedPayment = paymentProviders.value?.find(provider => provider.code === event.data.paymentType)

    const orderPayload: OrderPayload = {
      phone: authStore.user?.phone || '',
      full_name: event.data.fullName,
      region_id: event.data.region ? Number(event.data.region) : null,
      district_id: event.data.district ? Number(event.data.district) : null,
      // address: event.data.address,
      sale_type: 'online',
      payment_type: selectedPayment?.type || 'installment',
      payment_provider_id: selectedPayment?.id || 1,
      delivery_price: 0,
      promo_code: promoCode.value,
      installment_months: selectedPayment?.type === 'installment' ? (payload.value.installment.duration || 0) : undefined,
      products: payload.value.items.map(i => ({
        product_id: i.product_sku.product_id,
        product_sku_id: i.product_sku_id,
        quantity: i.quantity
      }))
    }

    const res = await OrderService.createOrder(orderPayload)
    if (!res?.uzum_contract_confirm_client && res?.uzum_contract_number) {
      await OrderService.updateContract({ order_id: res.id })
    }

    if (selectedPayment?.type === 'online_payment') {
      const resData = await OrderService.generateLink({
        order_id: res.id,
        payment_provider_id: selectedPayment.id,
        return_url: window.location.origin
      })
      if (resData?.data?.url) {
        clearCheckoutPayload()
        window.location.href = resData.data.url
        return
      }
    }

    if (res?.uzum_contract_confirm_client_url && !res?.uzum_contract_confirm_client) {
      clearCheckoutPayload()
      window.location.href = res.uzum_contract_confirm_client_url
    } else {
      toast.add({ title: t('checkout.order_success'), color: 'success', icon: 'i-heroicons-solid-check-circle' })
      clearCheckoutPayload()
      await navigateTo(localePath(`/checkout/success`))
      CartService.clearCart()
    }
  } finally {
    loading.value = false
  }
}
const onFormError = (event: { errors: { id: string, name: string }[] }) => {
  const firstError = event.errors?.[0]
  if (!firstError?.id) return

  if (isMobile.value) {
    if (firstError.name === 'region') {
      regionError.value = t('checkout.errors.region_required')
      // Avval elementga scroll qilamiz, keyin drawer ochamiz
      const el = document.getElementById(firstError.name)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setTimeout(() => regionDrawerRef.value?.open(), 300)
      return
    }
    if (firstError.name === 'district') {
      districtError.value = t('checkout.errors.district_required')
      const el = document.getElementById(firstError.name)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setTimeout(() => districtDrawerRef.value?.open(), 300)
      return
    }
  }

  const el = document.getElementById(firstError.id)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el?.focus({ preventScroll: true })
}

const openAddressModal = async () => {
  const overlay = useOverlay()
  let addressId
  if (isMobile.value) {
    addressId = await overlay.create(MobileDrawerAddressList).open({ addressList: addressList.value })
  } else {
    addressId = await overlay.create(CheckoutAddressListModal).open({ addressList: addressList.value })
  }
  if (addressId) {
    const address = addressList.value.find(address => address.id === addressId)
    state.district = address?.district_id
    state.address = address?.name
    state.region = address?.region_id
  }
}
</script>

<template>
  <div>
    <MobilePageHeader
      :title="t('common.order')"
    />
    <div class=" min-h-dvh md:py-6">
      <UContainer>
        <div class="mb-5 max-md:hidden">
          <Breadcrumbs
            :items="items"
          />
        </div>
        <div
          v-if="payload"
          class="flex max-lg:flex-col gap-2 md:gap-3 lg:gap-5"
        >
          <UForm
            ref="checkoutForm"
            class="w-full"
            :schema="schema"
            :state="state"
            @submit="onSubmit"
            @error="onFormError"
          >
            <div
              class="p-4 sm:p-6 rounded-3xl bg-secondary-50 w-full"
            >
              <h2 class="text-xl font-bold">
                {{ $t('checkout.receiver') }}
              </h2>
              <div class="mt-4">
                <CheckoutFormInput
                  v-model="state.fullName"
                  :label="$t('checkout.full_name')"
                  name="fullName"
                />
              </div>
            </div>
            <div
              class="p-4 sm:p-6 rounded-3xl bg-secondary-50 w-full my-2 md:my-4"
            >
              <div class="flex-center-between">
                <h2 class="text-xl font-bold">
                  {{ $t('checkout.delivery_address') }}
                </h2>
                <AppButton
                  v-if="addressList.length > 0"
                  color="gray"
                  size="sm"
                  :trailing-icon="!isMobile && 'i-lucide-chevron-right'"
                  @click="openAddressModal"
                >
                  <span class="max-md:hidden">
                    {{ t('checkout.select_from_saved_addresses') }}
                  </span>
                  <span class="md:hidden">
                    {{ t('profile.select') }}
                  </span>
                </AppButton>
              </div>
              <div class="grid grid-cols-2 gap-4 md:gap-5 mt-4">
                <!-- Region -->
                <UFormField
                  name="region"
                  :label="$t('checkout.region')"
                  class="max-md:col-span-2"
                  :ui="{ label: 'text-base' }"
                >
                  <!-- Desktop: USelectMenu -->
                  <USelectMenu
                    v-if="!isMobile"
                    v-model="state.region"
                    :search-input="false"
                    :items="regions"
                    value-key="id"
                    :label-key="`name.${locale}`"
                    :placeholder="$t('checkout.region_placeholder')"
                    class="w-full"
                    variant="none"
                    :ui="{ base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
                  />

                  <!-- Mobile: CheckoutSelectDrawer -->
                  <CheckoutSelectDrawer
                    v-else
                    ref="regionDrawerRef"
                    v-model="state.region"
                    name="region"
                    :items="regions"
                    :title="$t('checkout.region')"
                    :placeholder="$t('checkout.region_placeholder')"
                    :error="regionError"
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
                    v-if="!isMobile"
                    v-model="state.district"
                    :items="districts"
                    :search-input="false"
                    value-key="id"
                    :label-key="`name.${locale}`"
                    :placeholder="$t('checkout.district_placeholder')"
                    class="w-full"
                    :disabled="!state.region"
                    variant="none"
                    :ui="{ base: 'rounded-2xl p-3 md:p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
                  />

                  <!-- Mobile: CheckoutSelectDrawer -->
                  <CheckoutSelectDrawer
                    v-else
                    ref="districtDrawerRef"
                    v-model="state.district"
                    name="district"
                    :items="districts"
                    :title="$t('checkout.district')"
                    :placeholder="$t('checkout.district_placeholder')"
                    :disabled="!state.region"
                    :error="districtError"
                  />
                </UFormField>

                <!--                <CheckoutFormInput -->
                <!--                  v-model="state.address" -->
                <!--                  :label="$t('checkout.address')" -->
                <!--                  name="address" -->
                <!--                  class="col-span-2" -->
                <!--                /> -->
              </div>
            </div>
            <CheckoutPaymentTypeSection
              v-if="paymentProviders?.length"
              v-model:type="state.paymentType"
              :amount="totalWithDiscount"
              :installment="payload!.installment"
              :providers="paymentProviders"
              @update:installment="val => payload!.installment = val"
            />
          </UForm>
          <CheckoutSidebar
            v-model:promo-code="promoCode"
            :count="totalItems"
            :subtotal="totalPrice"
            :discount="totalDiscount"
            :total="totalWithDiscount"
            :loading="loading"
            :payment-type="state.paymentType"
            @submit="checkoutForm?.submit()"
          />
        </div>
      </UContainer>
    </div>
  </div>
</template>
