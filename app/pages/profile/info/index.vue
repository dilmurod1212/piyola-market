<script setup lang="ts">
import { formatPhone } from '~/utils'
import { computed } from '#imports'
import { useWindowSize } from '@vueuse/core'
import { ProfileFormModal } from '#components'

const { t } = useI18n()
const authStore = useAuthStore()
const localePath = useLocalePath()
const overlay = useOverlay()

const { width } = useWindowSize({ initialWidth: 400 })
const isMobile = computed(() => width.value < 768)
const user = computed(() => authStore.user)

const genders = computed(() => ({
  male: t('profile.male'),
  female: t('profile.female')
}))

const information = computed(() => ([
  {
    label: t('profile.full_name'),
    value: user.value?.name || t('profile.not_provided')
  },
  {
    label: t('profile.birth_date'),
    value: formatBirthDate(user.value?.birth) || t('profile.not_provided')
  },
  {
    label: t('profile.gender'),
    value: genders.value[user.value?.gender || 'male']
  },
  {
    label: t('common.phone_number'),
    value: formatPhone(user.value?.phone || '')
  },
  {
    label: t('profile.email'),
    value: user.value?.email || t('profile.not_provided')
  }
]))

definePageMeta({
  middleware: ['checker'],
  layoutProps: {
    showMobileNavigation: false,
    showMobileHeader: false
  }
})
useSeoMeta({
  title: t('profile.info_title')
})
const formatBirthDate = (date?: string) => {
  if (!date) return t('profile.not_provided')
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year}`
}

const openFormModal = () => {
  const modal = overlay.create(ProfileFormModal)
  modal.open()
}
</script>

<template>
  <div class="max-md:min-h-dvh flex flex-col max-md:pb-2">
    <template v-if="isMobile">
      <MobilePageHeader

        :title="t('profile.info_title')"
      >
        <template #left>
          <UButton
            icon="i-lucide-arrow-left"
            size="xl"
            class="rounded-full bg-muted"
            variant="ghost"
            :to="localePath('/profile')"
          />
        </template>
      </MobilePageHeader>
      <div>
        <LazyMobileProfileUserHeader
          orientation="vertical"
          class="rounded-2xl py-4 sm:py-6"
        />
        <UContainer class="rounded-2xl py-4 sm:py-6 bg-white mt-2">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-bold text-xl">
              {{ t('common.my_information') }}
            </h2>
            <UButton
              :to="localePath('/profile/info/edit')"
              variant="ghost"
              class="text-sm text-gray"
              icon="i-heroicons-solid-pencil-square"
              :label="t('common.edit')"
            />
          </div>
          <div class="space-y-3">
            <div
              v-for="item in information"
              :key="`user-info-${item.label}`"
              class="flex"
            >
              <span class="text-gray flex-1 font-normal  shrink-0">
                {{ item.label }}
              </span>
              <span class="flex-1 shrink-0">
                {{ item.value }}
              </span>
            </div>
          </div>
        </UContainer>
        <UContainer class="rounded-2xl py-4 sm:py-6 bg-white mt-2">
          <ProfileInfoAddress />
        </UContainer>
      </div>
    </template>
    <template v-else>
      <div
        class=" p-4 md:p-6 rounded-3xl bg-secondary-50"
      >
        <div class="mb-4 flex-center-between">
          <h2 class="text-black text-xl font-bold">
            {{ $t('profile.info_title') }}
          </h2>
          <AppButton

            size="sm"
            color="gray"
            icon="i-heroicons-solid-pencil-square"
            :label="t('common.edit')"
            @click="openFormModal"
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div
            v-for="item in information"
            :key="`user-info-${item.label}`"
            class="flex flex-col"
          >
            <span class="text-gray flex-1 font-normal  shrink-0">
              {{ item.label }}
            </span>
            <span class="flex-1 font-medium shrink-0">
              {{ item.value }}
            </span>
          </div>
        </div>

        <ProfileInfoAddress
          class="mt-6"
        />
      </div>
    </template>
  </div>
</template>
