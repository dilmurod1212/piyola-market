export const useSession = () => {
  const sessionId = useCookie('x_session_id', {
    maxAge: 60 * 60 * 24 * 365 * 10, // 10 years
    path: '/'
  })

  const getOrGenerateSessionId = () => {
    if (!sessionId.value) {
      sessionId.value = crypto.randomUUID()
    }
    return sessionId.value
  }

  return {
    sessionId,
    getOrGenerateSessionId
  }
}
