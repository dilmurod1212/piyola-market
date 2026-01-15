import { defineStore } from 'pinia'
import { AuthService } from '~/services/auth.api'

export const useAuthStore = defineStore('auth', () => {
  const token = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 30 }) // 30 days
  const user = ref<any>(null)

  const isAuthModalOpen = ref(false)
  const authPhone = ref('')

  const openModal = () => {
    isAuthModalOpen.value = true
  }

  const closeModal = () => {
    isAuthModalOpen.value = false
    authPhone.value = ''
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
  }

  return {
    token,
    user,
    isAuthModalOpen,
    authPhone,
    openModal,
    closeModal,
    setUser,
    setToken,
    logout
  }
})
