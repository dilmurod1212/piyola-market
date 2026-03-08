// composables/useDevice.ts
import { useWindowSize } from '@vueuse/core'

export const useDevice = () => {
  const { $device } = useNuxtApp()
  const isDev = import.meta.dev

  // Development: VueUse breakpoints (reactive)
  if (isDev) {
    const { width } = useWindowSize()

    const isMobile = computed(() => width.value < 768)

    return {
      isMobile

    }
  }

  // Production: User-Agent (SSR-friendly)
  return {
    isMobile: computed(() => $device?.isMobile ?? false)
  }
}
