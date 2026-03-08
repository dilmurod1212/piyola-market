import { defineStore } from 'pinia'
import type { User } from '~/types/auth.types'
import { AppAuthModal, MobileDrawerAuth } from '#components'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'

type actionName = 'checkout' | 'order'
export const useAuthStore = defineStore('auth', () => {
  const token = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 30 }) // 30 days
  const user = ref<User | null>(null)

  const overlay = useOverlay()
  const breakpoints = useBreakpoints(breakpointsTailwind)
  const isSmaller = breakpoints.smallerOrEqual('md')
  const localePath = useLocalePath()

  const isAuthModalOpen = ref(false)
  const authPhone = ref('')
  const pendingAction = ref<actionName | null>(null)

  const openModal = () => {
    // isAuthModalOpen.value = true
    if (isSmaller.value) {
      const modal = overlay.create(MobileDrawerAuth)
      modal.open()
    } else {
      const modal = overlay.create(AppAuthModal)
      modal.open()
    }
  }

  const closeModal = () => {
    overlay.close(overlay.overlays.at(-1)?.id)
    // isAuthModalOpen.value = false
    authPhone.value = ''
    // Do not clear pendingAction here, let the consumer clear it or it clears on execution
  }

  const setUser = (userData: any) => {
    user.value = userData
  }

  const setToken = (newToken: string) => {
    token.value = newToken
  }

  const logout = () => {
    token.value = null
    user.value = null
    navigateTo(localePath('/'))
  }

  return {
    token,
    user,
    isAuthModalOpen,
    authPhone,
    pendingAction,
    openModal,
    closeModal,
    setUser,
    setToken,
    logout
  }
})
