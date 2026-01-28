<script setup lang="ts">
import type { RadioGroupItem } from '@nuxt/ui'

const { t, locale, setLocale } = useI18n()
const overlay = useOverlay()
const dayjs = useDayjs()

const selectedLocale = ref<'uz' | 'ru' | 'en'>(locale.value)
const isLoading = ref(false)

const items = ref<RadioGroupItem[]>([
  {
    label: 'O’zbekcha',
    value: 'uz',
    flag: '/images/flags/uz.png'
  },
  {
    label: 'Русский',
    value: 'ru',
    flag: '/images/flags/ru.png'
  },
  {
    label: 'English',
    value: 'en',
    flag: '/images/flags/en.png'
  }
])

const selectLocale = async () => {
  isLoading.value = true
  await setLocale(selectedLocale.value)
  isLoading.value = false
  dayjs.locale(selectedLocale.value)
  overlay.closeAll()
}
</script>

<template>
  <UDrawer>
    <template #content>
      <UContainer class="pb-6">
        <!-- Title -->
        <h2 class="text-xl font-semibold mt-2">
          {{ t('profile.select_app_language') }}
        </h2>
        <URadioGroup
          v-model="selectedLocale"
          color="primary"
          class="py-3"
          variant="card"
          :default-value="locale"
          :items="items"
          :ui="{
            item: 'rounded-2xl border-transparent border-2 bg-gray-50 flex-row-reverse justify-between items-center p-4 pl-2',
            fieldset: 'gap-4'
          }"
        >
          <template #label="{ item }">
            <div class="flex items-center gap-1">
              <NuxtImg
                :src="`/flags/${item.value}.png`"
                class="w-6 h-6"
              />
              <h3>{{ item.label }}</h3>
            </div>
          </template>
        </URadioGroup>

        <AppButton
          :loading="isLoading"
          class="mt-3"
          :label="t('profile.select')"
          block
          @click="selectLocale"
        />
      </UContainer>
    </template>
  </UDrawer>
</template>
