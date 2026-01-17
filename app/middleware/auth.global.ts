import { useAuthStore } from '~/stores/auth'
import { AuthService } from '~/services/auth.api'

export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()
  const token = useCookie('auth_token')

  // if (import.meta.server) return

  if (token.value && !authStore.user) {
    try {
      const res = await AuthService.getMe()
      if (res.user) {
        authStore.setUser(res.user)
      } else {
        authStore.logout()
      }
    } catch (error) {
      console.error('Failed to fetch user:', error)
      authStore.logout()
    }
  }
})
