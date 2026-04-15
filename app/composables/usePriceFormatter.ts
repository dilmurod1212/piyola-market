import useFixedPrice from '~/composables/useFixedPrice'

export function priceFormatter(price: number | string) {
  const fixedPrice = useFixedPrice(price)
  const { t } = useI18n()
  const num = Number(fixedPrice)
  return new Intl.NumberFormat('uz-UZ').format(num) + ' ' + t('common.sum')
}
