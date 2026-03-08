import { useAuthStore } from '~/stores/auth'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const breakpoints = useBreakpoints(breakpointsTailwind)
  const isSmaller = breakpoints.smallerOrEqual('md')
  const authStore = useAuthStore()
  const localePath = useLocalePath()

  if (!authStore.user) {
    if (isSmaller.value && to.path === localePath('/profile')) {
      return true
    } else authStore.openModal()
  }

  return true
})
