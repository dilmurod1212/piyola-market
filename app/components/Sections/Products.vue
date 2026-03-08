<script setup lang="ts">
import { ProductService } from '~/services/product.api'
import type { Product } from '~/types/product.types'

const { t } = useI18n()
const localePath = useLocalePath()

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  categoryId: {
    type: Number,
    required: true
  },
  link: {
    type: String,
    default: '/catalog'
  },
  slug: {
    type: String,
    required: true
  }
})

const products = ref<Product[]>([])
const loading = ref(true)

const fetchProducts = async () => {
  loading.value = true
  try {
    const { data } = await ProductService.getRandomProducts(props.categoryId)
    products.value = data.filter(product => product?.is_active)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <section
    v-if="loading || products.length"
    class="py-4 md:py-6 lg:py-10 max-lg:rounded-2xl max-lg:mb-2"
  >
    <UContainer>
      <!-- Section Title -->
      <h2 class="font-bold text-xl md:text-4xl leading-[100%] mb-3 md:mb-5 lg:mb-8 text-neutral-900 dark:text-white capitalize">
        {{ title }}
      </h2>

      <!-- Loading State -->
      <div
        v-if="loading"
        class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-3 lg:gap-5 md:mb-10"
      >
        <div
          v-for="i in 5"
          :key="i"
          class="flex flex-col gap-2 md:gap-3 lg:gap-5"
        >
          <USkeleton class="w-full h-[309px] rounded-[13px]" />
          <USkeleton class="w-1/2 h-6" />
          <USkeleton class="w-3/4 h-4" />
        </div>
      </div>

      <!-- Products Grid -->
      <div
        v-else
        class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-3 lg:gap-5 mb-4 md:mb-10"
      >
        <ProductCard
          v-for="product in products"
          :key="product.name['en']"
          :product="product"
        />
      </div>

      <!-- See More Button -->
      <div
        v-if="!loading && products.length"
        class="flex justify-center"
      >
        <!--        <UButton -->
        <!--         -->
        <!--          variant="ghost" -->
        <!--          :label="t('common.see_more_products')" -->
        <!--          class="group relative rounded-2xl max-md:w-full flex justify-center lg:rounded-full font-semibold px-8 py-2 md:py-3 ring-1 ring-neutral-900 overflow-hidden bg-transparent transition-all duration-500 hover:ring-black hover:text-white hover:shadow-lg hover:shadow-black/20 before:content-[''] before:absolute before:inset-0 before:bg-primary before:translate-y-full before:transition-transform before:duration-500 before:ease-out hover:before:translate-y-0 [&>*]:relative [&>*]:z-10" -->
        <!--          size="xl" -->
        <!--          trailing-icon="i-heroicons-arrow-up-right-20-solid" -->
        <!--          :ui="{ -->
        <!--            trailingIcon: 'transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' -->
        <!--          }" -->
        <!--        /> -->
        <AppButton
          class="max-md:w-full"
          :to="localePath(`${link}/${slug}`)"
          :label="t('common.see_more_products')"
          trailing-icon="i-heroicons-arrow-up-right-20-solid"
        />
      </div>
    </UContainer>
  </section>
</template>
