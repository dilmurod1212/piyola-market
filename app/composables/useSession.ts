export const useSession = () => {
  const sessionId = useCookie('x_session_id', {
    maxAge: 60 * 60 * 24 * 365 * 10, // 10 years
    path: '/'
  })

  const getOrGenerateSessionId = () => {
    if (!sessionId.value) {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        sessionId.value = crypto.randomUUID()
      } else {
        // Fallback for non-secure contexts or older environments
        sessionId.value = Date.now().toString(36) + Math.random().toString(36).substring(2)
      }
    }
    return sessionId.value
  }

  return {
    sessionId,
    getOrGenerateSessionId
  }
}
