<script setup lang="ts">
const { t } = useI18n()

const handleCall = () => {}
const handleOpenMap = () => {}
</script>

<template>
  <UDrawer>
    <template #content>
      <UContainer class="pb-6">
        <!-- Title -->
        <h2 class="text-xl font-semibold  mb-3 mt-2">
          {{ t('profile.contact_us') }}
        </h2>

        <!-- Call Center Section -->
        <div class="mb-3">
          <h3 class="text-base font-semibold mb-2">
            {{ t('profile.call_center_number') }}
          </h3>

          <a
            href="tel:+998939087085"
            class="w-full flex items-center gap-2 px-3 py-4 bg-gray-50  rounded-2xl hover:bg-gray-200 transition-all duration-200"
            @click="handleCall"
          >
            <UIcon
              name="i-heroicons-solid-phone"
              class="w-5 h-5 text-gray"
            />

            <span class="">
              {{ '+998 93 908-70-85' }}
            </span>
          </a>
        </div>

        <!-- Office Address Section -->
        <div>
          <h3 class="text-base font-semibold mb-2">
            {{ t('profile.our_address') }}
          </h3>

          <div
            class="w-full flex items-center gap-2 px-3 py-4 bg-gray-50  rounded-2xl hover:bg-gray-200 transition-all duration-200"
            @click="handleOpenMap"
          >
            <UIcon
              name="i-heroicons-solid-map-pin"
              class="w-5 h-5 text-gray shrink-0"
            />

            <div class="flex-1 min-w-0">
              <p class="text-base text-gray-900 leading-relaxed">
                {{ 'Toshkent shahri, Chilonzor tumani, Muqimiy ko’cha, 48-uy' }}
              </p>
            </div>
          </div>
        </div>
      </UContainer>
    </template>
  </UDrawer>
</template>
