export function priceFormatter(price: number | string) {
  const { t } = useI18n()
  const num = typeof price === 'string' ? Number(price) : price
  return new Intl.NumberFormat('uz-UZ').format(num) + ' ' + t('common.sum')
}
