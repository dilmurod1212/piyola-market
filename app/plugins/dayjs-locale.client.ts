import dayjs from 'dayjs'
import '~/utils/dayjs/uz'

export default defineNuxtPlugin(() => {
  const locale = useCookie('i18n_redirected')

  dayjs.locale(locale.value as string)
})
