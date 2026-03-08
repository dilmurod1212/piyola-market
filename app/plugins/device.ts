export default defineNuxtPlugin(() => {
  let userAgent = ''

  if (import.meta.server) {
    const headers = useRequestHeaders(['user-agent'])
    userAgent = headers['user-agent'] || ''
  } else {
    userAgent = navigator.userAgent
  }

  const isMobile = /mobile|android|iphone|ipad/i.test(userAgent)

  return {
    provide: {
      device: {
        isMobile
      }
    }
  }
})
