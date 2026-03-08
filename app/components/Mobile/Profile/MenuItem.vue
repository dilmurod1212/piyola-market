<script setup lang="ts">
import { NuxtLink, NuxtLinkLocale, UIcon } from '#components'

interface Props {
  item: {
    icon: string | object | VNode
    label: string
    badge?: string
    to?: string
    extra?: any
    click?: () => {} | undefined
  }
}

defineProps<Props>()
</script>

<template>
  <component
    :is="item.to ? NuxtLinkLocale : 'button'"
    :to="item?.to"
    class="bg-white rounded-2xl py-2 block group w-full"
    @click="item?.click"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex gap-3">
        <div class="text-2xl text-gray group-hover:text-primary transition-all duration-300 flex justify-center items-center">
          <component
            :is="typeof item.icon === 'string' ? UIcon : item.icon"
            :name="item?.icon"
            :class="[typeof item.icon === 'string' ? 'w-6 h-6' : 'text-2xl']"
          />
        </div>

        <p class="font-normal ">
          {{ item.label }}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <div
          v-if="item?.extra"
          class="text-gray text-sm"
        >
          {{ item.extra }}
        </div>
        <UIcon
          name="i-heroicons-chevron-right"
          class="w-5 h-5 text-gray group-hover:text-primary transition-all duration-300 shrink-0"
        />
      </div>
    </div>
  </component>
</template>
