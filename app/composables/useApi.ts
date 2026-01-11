export const useApi = <T = any>(
  url: string,
  options: any = {}
) => {
  const config = useRuntimeConfig()
  const token = useCookie('access_token')
  const toast = import.meta.client ? useToast() : null

  const defaults = {
    baseURL: config.public.apiBase,
    headers: {
      ...(token.value ? { Authorization: `Bearer ${token.value}` } : {})
    },
    onResponseError({ response }: any) {
      if (!import.meta.client) return

      const errorData = response._data
      const message = errorData?.message || 'Salomatlikda xatolik yuz berdi'

      if (response.status === 401) {
        // Handle unauthorized
      }

      toast?.add({
        title: 'Xatolik',
        description: message,
        color: 'error'
      })
    }
  }

  return $fetch<T>(url, { ...defaults, ...options })
}
