import { useAuthStore } from '~/stores/auth'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

export default defineNuxtRouteMiddleware(async () => {
  const breakpoints = useBreakpoints(breakpointsTailwind)
  const isSmaller = breakpoints.smallerOrEqual('md')
  const authStore = useAuthStore()

  if (!authStore.user && !isSmaller.value) return navigateTo('/')
  return true
})
