<script setup lang="ts">
import type CheckoutSelectDrawer from '~/components/Checkout/SelectDrawer.vue'
import * as z from 'zod'
import type { FormSubmitEvent, Form } from '@nuxt/ui'
import type { OrderPayload } from '~/types/order.types'
import { OrderService } from '~/services/order.api'
import { CartService } from '~/services/cart.api'
import type { CheckoutPayload } from '~/types/cart.types'
import type { District, PaymentProvider, Region } from '~/types/common.types'
import { CommonService } from '~/services/common.api'
import { AppAuthModal, MobileDrawerAuth } from '#components'
import { remove998Prefix, useAuthStore } from '#imports'
import { AuthService } from '~/services/auth.api'
import type { AuthResponse } from '~/types/auth.types'
import { useWindowSize } from '@vueuse/core'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const overlay = useOverlay()
const authStore = useAuthStore()
const { user } = storeToRefs(useAuthStore())
const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
const route = useRoute()

type Schema = z.output<typeof schema>
const schema = z.object({
  fullName: z
    .string({ message: t('checkout.errors.name_required') })
    .min(3, t('checkout.errors.name_min')),
  phone: z
    .string({ message: t('profile.errors.phone_required') })
    .min(12, { message: t('profile.errors.phone_min') }),

  region: z
    .union([z.string(), z.number()], { message: t('checkout.errors.region_required') }),

  district: z
    .union([z.string(), z.number()], { message: t('checkout.errors.district_required') })

  // address: z
  //   .string({ message: t('checkout.errors.address_required') })
  //   .min(5, t('checkout.errors.address_min'))
})

const props = defineProps<{ payload: CheckoutPayload }>()
const { payload } = toRefs(props)
const regions = ref<Region[]>([])
const providers = ref<PaymentProvider[]>([])
const districts = ref<District[]>([])
const checkoutForm = ref<Form<Schema> | null>(null)
const loading = ref(false)
const hasAccountResponse: Ref<AuthResponse | null> = ref(null)
const errors = computed(() => checkoutForm.value?.errors)
const regionError = computed((): boolean => !!errors.value?.some(error => error.name === 'region'))
const districtError = computed((): boolean => !!errors.value?.some(error => error.name === 'district'))

const state = reactive<Partial<Schema>>({
  fullName: undefined,
  region: undefined,
  district: undefined,
  phone: undefined
})

onMounted(() => {
  getRegions()
  getProviders()
  if (user.value) {
    state.fullName = user.value.name
    state.district = user.value.district_id
    // state.address = user.value.address
    state.region = user.value.region_id
    state.phone = remove998Prefix(user.value?.phone)
  }
})

watch(() => [state.region, state.district], ([region, district]) => {
  if (region) checkoutForm.value?.clear('region')
  if (district) checkoutForm.value?.clear('district')
  // if (address?.length > 4) checkoutForm.value?.clear('address')
}, { flush: 'post' })

watch(() => state.region, async (newRegionId) => {
  if (newRegionId) {
    const res = await CommonService.getDistricts(Number(newRegionId))
    districts.value = res

    const currentDistrictExists = res.find(d => String(d.id) === String(state.district))
    if (!currentDistrictExists) {
      state.district = undefined
    }
  } else {
    districts.value = []
    state.district = undefined
  }
})
const getProviders = async () => {
  const data = await CommonService.getPaymentProviders()
  providers.value = data.filter(provider => provider.code !== 'uzum')
}
const getRegions = async () => {
  regions.value = await CommonService.getRegions()
}
async function onSubmit(event: FormSubmitEvent<Schema>) {
  const formattedPhone: string = `998${event.data.phone.replace(/\D/g, '')}`
  try {
    loading.value = true
    // if (!user.value) {
    //   hasAccountResponse.value = await AuthService.hasAccount(formattedPhone)
    //   await AuthService.sendCode(formattedPhone)
    //   authStore.authPhone = formattedPhone
    //   overlay.create(isMobile.value ? MobileDrawerAuth : AppAuthModal).open({ isCheckout: true, phone: formattedPhone, accountResponse: hasAccountResponse.value })
    //   // if (!modalRes) throw new Error('Modal unsuccessful')
    // }

    const selectedPayment = providers.value?.find(provider => provider.code === payload.value.paymentType)

    const orderPayload: OrderPayload = {
      phone: formattedPhone,
      full_name: event.data.fullName,
      region_id: event.data.region ? Number(event.data.region) : null,
      district_id: event.data.district ? Number(event.data.district) : null,
      sale_type: 'online',
      payment_type: selectedPayment?.type || 'installment',
      payment_provider_id: selectedPayment?.id || 1,
      delivery_price: 0,
      promo_code: null,
      installment_months: !selectedPayment?.type ? (payload.value.installment.duration || 0) : undefined,
      products: payload.value.items.map(i => ({
        product_id: i.product_sku.product_id,
        product_sku_id: i.product_sku_id,
        quantity: i.quantity
      }))
    }

    const res = await OrderService.createOrder(orderPayload, route.query)
    if (!res?.uzum_contract_confirm_client && res?.uzum_contract_number) {
      await OrderService.updateContract({ order_id: res.id })
    }

    if (selectedPayment?.type === 'online_payment') {
      const resp = await OrderService.generateLink({
        order_id: res.id,
        payment_provider_id: selectedPayment.id,
        return_url: window.location.origin
      })
      if (resp?.data?.url) {
        window.location.href = resp.data.url
        return
      }
    }

    if (res?.uzum_contract_confirm_client_url && !res?.uzum_contract_confirm_client) {
      window.location.href = res.uzum_contract_confirm_client_url
    } else {
      toast.add({ title: t('checkout.order_success'), color: 'success', icon: 'i-heroicons-solid-check-circle' })
      navigateTo(localePath(`/checkout/success`))
      CartService.clearCart()
    }
    // overlay.close(overlay.overlays.at(user.value ? -1 : -2)?.id)
    overlay.closeAll()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UForm
    ref="checkoutForm"
    class="w-full space-y-5"
    :schema="schema"
    :state="state"
    @submit="onSubmit"
  >
    <CheckoutFormInput
      v-model="state.fullName"
      :label="$t('checkout.full_name')"
      name="fullName"
    />
    <UFormField
      :label="$t('profile.phone')"
      name="phone"
      :ui="{ label: 'text-base' }"
    >
      <UInput
        v-model="state.phone"
        v-maska="'## ###-##-##'"
        :disabled="!!user?.phone"
        :placeholder="`00 000-00-00`"
        type="tel"
        variant="none"
        class="w-full"
        :ui="{ leading: 'pointer-events-none', base: 'text-base rounded-2xl p-3 md:p-4 md:py-3.5 pl-26! bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
      >
        <template #leading>
          <div class="flex items-center gap-2 shrink-0 cursor-pointer group pl-2">
            <img
              src="https://flagcdn.com/w40/uz.png"
              alt="UZ"
              class="w-6 h-4 object-cover rounded-sm"
            >
          </div>
          <USeparator
            orientation="vertical"
            class="h-6 mx-2.5 "
          />
          <p class="text-base">
            +998
          </p>
        </template>
      </UInput>
    </UFormField>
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

    <!--    <CheckoutFormInput -->
    <!--      v-model="state.address" -->
    <!--      :label="$t('checkout.address')" -->
    <!--      name="address" -->
    <!--      class="col-span-2" -->
    <!--    /> -->
    <AppButton
      size="md"
      :label="t('order.place_order')"
      block
      :loading="loading"
      type="submit"
      ios-style
    />
  </UForm>
</template>
