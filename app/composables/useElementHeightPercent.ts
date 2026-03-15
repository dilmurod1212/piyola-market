// useElementHeightPercent.ts
import type { Ref } from 'vue'
import { ref, unref, watch, onMounted, onUnmounted } from 'vue'

export const useElementHeightPercent = (elementRef: Ref<HTMLElement | null>) => {
  const heightPercent = ref<number>(0)
  let resizeObserver: ResizeObserver | null = null

  const calculatePercent = () => {
    const element = unref(elementRef)
    if (!element) return

    const elementHeight = element.offsetHeight
    const viewportHeight = window.innerHeight
    heightPercent.value = (elementHeight / viewportHeight) * 100
  }

  onMounted(() => {
    calculatePercent()

    // ResizeObserver - element o'zgarganda hisobla
    resizeObserver = new ResizeObserver(() => {
      calculatePercent()
    })

    const element = unref(elementRef)
    if (element) {
      resizeObserver.observe(element)
    }

    // Window resize - ekran o'lgani o'zgarganda
    window.addEventListener('resize', calculatePercent)
  })

  onUnmounted(() => {
    if (resizeObserver) {
      resizeObserver.disconnect()
    }
    window.removeEventListener('resize', calculatePercent)
  })

  // Ref o'zgarganda
  watch(() => unref(elementRef), (newElement) => {
    if (resizeObserver) {
      resizeObserver.disconnect()
    }
    if (newElement) {
      calculatePercent()
      resizeObserver?.observe(newElement)
    }
  })

  return {
    heightPercent
  }
}
