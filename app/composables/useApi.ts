import { useAuthStore } from '~/stores/auth'

export const useApi = <T = any>(
  url: string,
  options: any = {}
) => {
  const authStore = useAuthStore()
  const config = useRuntimeConfig()
  const token = useCookie('auth_token')
  const sessionId = useCookie('session_id', { maxAge: 60 * 60 * 24 * 365 })
  if (!sessionId.value) {
    sessionId.value = Date.now().toString(36) + Math.random().toString(36).substring(2)
  }

  const toast = import.meta.client ? useToast() : null
  const locale = useNuxtApp().$i18n?.locale.value || 'uz'
  const t = useNuxtApp().$i18n?.t

  // Inject session_id into query if the URL matches specific patterns
  const queryParams = { ...(options.query || {}) }
  const needsSessionInQuery = url.includes('/cart') || url.includes('/favorites')
  if (needsSessionInQuery && sessionId.value) {
    queryParams.session_id = sessionId.value
  }

  const defaults = {
    baseURL: config.public.apiBase,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Accept-Language': locale,
      'x-session-id': sessionId.value,
      ...(token.value ? { Authorization: `Bearer ${token.value}` } : {})
    },
    onResponseError({ response }: any) {
      if (!import.meta.client) return
      const errorData = response._data
      const message = errorData?.message || 'Ichki xatolik yuz berdi'

      if (response.status === 401) {
        authStore.logout()
      }
      toast?.add({
        title: message || t('common.error'),
        icon: 'i-heroicons-solid-x-circle',
        color: 'error'
      })
    }
  }

  return $fetch<T>(url, { ...defaults, ...options, query: queryParams })
}
