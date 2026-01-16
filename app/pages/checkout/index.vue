<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import * as z from 'zod'
import type { FormSubmitEvent, Form } from '@nuxt/ui'
import { useCheckout } from '~/composables/useCheckout'
import { useAuthStore } from '~/stores/auth'
import { OrderService } from '~/services/order.api'
import type { OrderPayload } from '~/types/order.types'
import type { CheckoutPayload } from '~/types/cart.types'

import { CommonService } from '~/services/common.api'
import type { Region, District } from '~/types/common.types'

type Schema = z.output<typeof schema>

const paymentTypeValues = [
  'click',
  'payme',
  'uzum',
  'installment_payment'
] as const

const schema = z.object({
  fullName: z
    .string({ message: 'Ism va familiya majburiy' })
    .min(3, 'Ism va familiya kamida 3 ta belgidan iborat bo‘lishi kerak'),

  region: z
    .union([z.string(), z.number()], { message: 'Viloyat kiritilishi shart' }),

  district: z
    .union([z.string(), z.number()], { message: 'Tuman kiritilishi shart' }),

  address: z
    .string({ message: 'Manzil majburiy' })
    .min(5, 'Manzil kamida 5 ta belgidan iborat bo‘lishi kerak'),

  paymentType: z.enum(paymentTypeValues as unknown as [string, ...string[]], {
    errorMap: () => ({ message: 'To‘lov turi tanlanishi shart' })
  })
})

const checkoutForm = ref<Form<Schema> | null>(null)

const items = ref([
  { label: 'Home', to: '/' },
  { label: 'Checkout' }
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

const localePath = useLocalePath()
const toast = useToast()
const router = useRouter()
const authStore = useAuthStore()
const { getCheckoutPayload, clearCheckoutPayload } = useCheckout()
const payload = ref<CheckoutPayload | null>(null)

const totalItems = computed(() => payload.value?.items.reduce((acc, item) => acc + item.quantity, 0) || 0)
const totalPrice = computed(() => payload.value?.items.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0) || 0)
const subtotal = computed(() => payload.value?.items.reduce((acc, item) => {
  // Use original sku price if available, otherwise fallback to item price (which might be the same)
  // Assuming item.product_sku.price is the base price.
  if (!item.product_sku) return acc + (Number(item.price) * item.quantity)
  return acc + (Number(item.product_sku.price) * item.quantity)
}, 0) || 0)
const discount = computed(() => subtotal.value - totalPrice.value)

const loading = ref(false)

const isInstallment = computed(() => payload.value?.installment.active || false)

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
      console.error('Failed to fetch districts', error)
    }
  } else {
    districts.value = []
    state.district = undefined
  }
})

onMounted(async () => {
  const data = getCheckoutPayload()
  if (!data || !data.items.length) {
    await router.push('/cart')
    return
  }
  payload.value = data

  // Fetch Regions
  try {
    const res = await CommonService.getRegions()
    regions.value = res
  } catch (e) {
    console.error('Failed to fetch regions', e)
  }

  const user = authStore.user
  if (user) {
    state.fullName = user.name || ''
    // state.phone = user.phone || ''

    if (user.region_id) {
      state.region = user.region_id
      try {
        const dRes = await CommonService.getDistricts(user.region_id)
        districts.value = dRes
        if (user.district_id) {
          state.district = user.district_id
        }
      } catch (e) { console.error(e) }
    }
  }

  if (data.installment.active) {
    state.paymentType = 'installment_payment'
  }
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!payload.value) return

  loading.value = true
  try {
    const paymentMap: Record<string, { type: string, providerId: number }> = {
      installment_payment: { type: 'installment', providerId: 1 },
      click: { type: 'online', providerId: 2 },
      payme: { type: 'online', providerId: 3 },
      uzum: { type: 'online', providerId: 4 }
    }

    const selectedPayment = paymentMap[event.data.paymentType] || { type: 'online', providerId: 1 }

    const orderPayload: OrderPayload = {
      full_name: event.data.fullName,
      region_id: event.data.region ? Number(event.data.region) : null,
      district_id: event.data.district ? Number(event.data.district) : null,
      address: event.data.address,
      sale_type: 'online',
      payment_type: selectedPayment.type,
      payment_provider_id: selectedPayment.providerId,
      delivery_price: 0,
      installment_months: payload.value.installment.active ? (payload.value.installment.duration || 0) : undefined,
      products: payload.value.items.map(i => ({
        product_id: i.product_sku.product_id,
        product_sku_id: i.product_sku_id,
        quantity: i.quantity
      }))
    }

    const res = await OrderService.createOrder(orderPayload)
    // if (selectedPayment.type === 'installment' && res?.is_enough_limit && res.has_limit) {
    //   const contractRes = await OrderService.createContract({
    //     order_id: res.id,
    //     callback: window.location.origin
    //   })
    //   if (contractRes.redirect_url) {
    //     window.location.href = contractRes.redirect_url
    //     return
    //   }
    // }
    //
    toast.add({ title: 'Muvaffaqiyatli', description: 'Buyurtma qabul qilindi', color: 'success' })
    clearCheckoutPayload()
    await navigateTo(localePath(`/profile/orders/${res.id}`))
  } catch (error) {
    console.error(error)
    toast.add({ title: 'Xatolik', description: 'Buyurtma yaratishda xatolik yuz berdi', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="bg-muted min-h-screen py-6">
    <UContainer>
      <div class="mb-5">
        <Breadcrumbs
          :items="items"
        />
      </div>
      <div
        v-if="payload"
        class="flex flex-col lg:flex-row gap-5"
      >
        <div class="flex max-lg:flex-col gap-5">
          <UForm
            ref="checkoutForm"
            class="w-full"
            :schema="schema"
            :state="state"
            @submit="onSubmit"
          >
            <div
              class="p-4 md:p-6 rounded-3xl bg-secondary-50 w-full"
            >
              <h2 class="text-xl font-bold">
                Buyurtmani oluvchi
              </h2>
              <div class="mt-4">
                <CheckoutFormInput
                  v-model="state.fullName"
                  label="To'liq ism"
                  name="fullName"
                />
              </div>
            </div>
            <div
              class="p-4 md:p-6 rounded-3xl bg-secondary-50 w-full my-4"
            >
              <h2 class="text-xl font-bold">
                Yetkazib berish manzili
              </h2>
              <div class="grid grid-cols-2 gap-5 mt-4">
                <!-- Region Select -->
                <UFormField
                  name="region"
                  label="Viloyat"
                  :ui="{ label: 'text-base' }"
                >
                  <USelectMenu
                    v-model="state.region"
                    :items="regions"
                    value-key="id"
                    label-key="name.uz"
                    placeholder="Viloyatni tanlang"
                    class="w-full"
                    variant="none"
                    :ui="{ base: 'rounded-2xl p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
                  />
                </UFormField>

                <!-- District Select -->
                <UFormField
                  name="district"
                  label="Shahar/Tuman"
                  :ui="{ label: 'text-base' }"
                >
                  <USelectMenu
                    v-model="state.district"
                    :items="districts"
                    value-key="id"
                    label-key="name.uz"
                    placeholder="Tumanni tanlang"
                    class="w-full"
                    :disabled="!state.region"
                    variant="none"
                    :ui="{ base: 'rounded-2xl p-4 bg-[#F1F2F7] border border-transparent focus:border-gray transition-all' }"
                  />
                </UFormField>

                <CheckoutFormInput
                  v-model="state.address"
                  label="Manzil"
                  name="address"
                  class="col-span-2"
                />
              </div>
            </div>
            <CheckoutPaymentTypeSection
              v-model:type="state.paymentType"
              :amount="totalPrice"
              :installment="payload!.installment"
              @update:installment="val => payload!.installment = val"
            />
          </UForm>
          <CheckoutSidebar
            :count="totalItems"
            :subtotal="subtotal"
            :discount="discount"
            :total="totalPrice"
            :loading="loading"
            :payment-type="state.paymentType"
            @submit="checkoutForm?.submit()"
          />
        </div>
      </div>
    </UContainer>
  </div>
</template>
