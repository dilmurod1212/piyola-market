<script setup lang="ts">
import Breadcrumbs from '~/components/App/Breadcrumbs.vue'
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useCheckout } from '~/composables/useCheckout'
import { useAuthStore } from '~/stores/auth'
import { OrderService } from '~/services/order.api'
import type { OrderPayload } from '~/types/order.types'
import type { CheckoutPayload } from '~/types/cart.types'
import CheckoutSummary from '~/components/Checkout/Summary.vue'

import { CommonService } from '~/services/common.api'
import type { Region, District, PaymentProvider } from '~/types/common.types'
import { vMaska } from 'maska/vue'

type Schema = z.output<typeof schema>

const schema = z.object({
  fullName: z
    .string({ message: 'Ism va familiya majburiy' })
    .min(3, 'Ism va familiya kamida 3 ta belgidan iborat bo‘lishi kerak'),

  phone: z
    .string({ message: 'Telefon raqam majburiy' })
    .min(17, 'Telefon raqam noto‘g‘ri') // Length of "+998 ## ### ## ##" is 17
    .optional() // Optional or required? User usually needs phone. Let's make it optional if fallback exists, but better required.
    .or(z.literal('')),

  region: z
    .union([z.string(), z.number()], { message: 'Viloyat kiritilishi shart' }),

  district: z
    .union([z.string(), z.number()], { message: 'Tuman kiritilishi shart' }),

  address: z
    .string({ message: 'Manzil majburiy' })
    .min(5, 'Manzil kamida 5 ta belgidan iborat bo‘lishi kerak'),

  paymentType: z.string({
    message: 'To‘lov turi tanlanishi shart'
  })
})

const paymentProviders = ref<PaymentProvider[]>([])

const items = ref([
  { label: 'Asosiy', to: '/' },
  { label: 'Savat', to: '/cart' },
  { label: 'Rasmiylashtirish' }
])

const state = reactive<Partial<Schema>>({
  fullName: undefined,
  phone: undefined, // Phone added to state
  region: undefined,
  district: undefined,
  address: undefined,
  paymentType: undefined
})

const regions = ref<Region[]>([])
const districts = ref<District[]>([])

const toast = useToast()
const router = useRouter()
const authStore = useAuthStore()
const { getCheckoutPayload, clearCheckoutPayload } = useCheckout()
const payload = ref<CheckoutPayload | null>(null)

const totalItems = computed(() => payload.value?.items.reduce((acc, item) => acc + item.quantity, 0) || 0)
const totalPrice = computed(() => payload.value?.items.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0) || 0)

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
    state.phone = user.phone || ''

    if (user.region_id) {
      state.region = String(user.region_id)
      try {
        const dRes = await CommonService.getDistricts(user.region_id)
        districts.value = dRes
        if (user.district_id) {
          state.district = String(user.district_id)
        }
      } catch (e) { console.error(e) }
    }
  }

  if (data.installment.active) {
    const installmentProvider = paymentProviders.value.find(t => t.code === 'installment' || t.code === 'installment_payment')

    if (installmentProvider) {
      state.paymentType = installmentProvider.code
      paymentProviders.value = [installmentProvider]
    } else {
      paymentProviders.value = paymentProviders.value.filter(t => t.code === 'installment' || t.code === 'installment_payment')
    }
  } else {
    paymentProviders.value = paymentProviders.value.filter(t => t.code !== 'installment' && t.code !== 'installment_payment')
  }
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!payload.value) return

  try {
    const orderPayload: OrderPayload = {
      full_name: event.data.fullName,
      phone: event.data.phone || authStore.user?.phone || '',
      region_id: event.data.region ? Number(event.data.region) : null,
      district_id: event.data.district ? Number(event.data.district) : null,
      address: event.data.address,
      payment_method: event.data.paymentType,
      items: payload.value.items.map(i => ({
        product_sku_id: i.product_sku_id,
        quantity: i.quantity,
        price: Number(i.price)
      })),
      installment: payload.value.installment.active
        ? {
            active: true,
            duration: payload.value.installment.duration,
            monthly_payment: 0
          }
        : undefined
    }

    await OrderService.createOrder(orderPayload)

    toast.add({ title: 'Muvaffaqiyatli', description: 'Buyurtma qabul qilindi', color: 'success' })
    clearCheckoutPayload()
    router.push('/')
  } catch (error) {
    console.error(error)
    toast.add({ title: 'Xatolik', description: 'Buyurtma yaratishda xatolik yuz berdi', color: 'error' })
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
        <UForm
          class="flex-1"
          :schema="schema"
          :state="state"
          @submit="onSubmit"
        >
          <div
            class="p-6 rounded-3xl bg-secondary-50 w-full"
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
            class="p-6 rounded-3xl bg-secondary-50 w-full my-4"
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
          <div
            class="p-6 rounded-3xl bg-secondary-50 w-full"
          >
            <h2 class="text-xl font-bold mb-4">
              To’lov turi
            </h2>
            <UFormField name="paymentType">
              <URadioGroup
                v-model="state.paymentType"
                indicator="end"
                variant="card"
                class="mt-4"
                orientation="horizontal"
                :ui="{ fieldset: 'flex flex-wrap gap-5', item: 'w-[140px] rounded-2xl bg-gray-50 border-2 transition-all border-transparent', container: 'hidden' }"
                :items="paymentProviders"
                value-attribute="code"
              >
                <template #label="{ item }">
                  <div class="h-12 w-full flex justify-center items-center">
                    <img
                      v-if="item.logo"
                      :src="item.logo"
                      :alt="item.name"
                      class="h-8 object-contain"
                    >
                    <span v-else>{{ item.name }}</span>
                  </div>
                  <p class="mt-2.5 leading-6 text-center text-sm">
                    {{ item.name }}
                  </p>
                </template>
              </URadioGroup>
            </UFormField>
          </div>

          <UButton
            type="submit"
            class="mt-6 w-full justify-center bg-black! text-white rounded-2xl h-14 text-base font-bold lg:hidden"
          >
            Buyurtma berish
          </UButton>
        </UForm>

        <!-- Right Sidebar -->
        <div
          class="lg:w-[400px] shrink-0 space-y-4"
        >
          <!--          <div class="p-6 rounded-[20px] bg-white space-y-4 max-h-[400px] overflow-y-auto"> -->
          <!--            <h3 class="font-bold text-lg"> -->
          <!--              Mahsulotlar -->
          <!--            </h3> -->
          <!--            <div class="space-y-3"> -->
          <!--              <div -->
          <!--                v-for="item in payload.items" -->
          <!--                :key="item.product_sku_id" -->
          <!--                class="flex gap-3" -->
          <!--              > -->
          <!--                <img -->
          <!--                  :src="item.product_sku.images?.[0] || item.product_sku.product.main_image" -->
          <!--                  class="w-16 h-16 object-cover rounded-lg bg-gray-50" -->
          <!--                > -->
          <!--                <div class="flex-1 text-sm"> -->
          <!--                  <p class="font-medium line-clamp-2"> -->
          <!--                    {{ item.product_sku.product.name.uz }} -->
          <!--                  </p> -->
          <!--                  <p class="text-gray mt-1"> -->
          <!--                    {{ Number(item.price).toLocaleString('uz-UZ') }} so'm x {{ item.quantity }} -->
          <!--                  </p> -->
          <!--                </div> -->
          <!--              </div> -->
          <!--            </div> -->
          <!--          </div> -->

          <CheckoutSummary
            :total-items="totalItems"
            :total-price="totalPrice"
          />

          <div
            v-if="isInstallment"
            class="p-4 bg-primary-50 rounded-2xl border border-primary-200"
          >
            <h4 class="font-bold text-primary-700 mb-1">
              Muddatli to'lov
            </h4>
            <p class="text-sm text-primary-600">
              Muddati: {{ payload.installment.duration }} oy
            </p>
            <!-- Note: We don't have monthly payment amount here to show, consider storing it in payload next time -->
          </div>

          <UButton
            type="submit"
            class="w-full justify-center bg-black! text-white rounded-2xl h-14 text-base font-bold hidden lg:flex"
            @click="onSubmit({ data: state as any } as any)"
          >
            Buyurtma berish
          </UButton>
        </div>
      </div>
    </UContainer>
  </div>
</template>
