export function cleanHTMLContent(htmlString: string) {
  if (!htmlString) return ''

  let clean = htmlString.replace(/&nbsp;/g, ' ')

  clean = clean.replace(/\s+/g, ' ')

  clean = clean.replace(/>\s+</g, '><')

  return clean.trim()
}

export function formatAmount(number: number | string) {
  return number && number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function formatPhone(phone: string | number): string {
  const digits = String(phone).replace(/\D/g, '')

  // 998 bilan boshlansa
  if (digits.startsWith('998') && digits.length === 12) {
    return `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`
  }

  // 9 xonali bo‘lsa (90 978 16 63)
  if (digits.length === 9) {
    return `+998 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`
  }

  // fallback
  return phone.toString()
}

export function createObjectUrl(file: File): string {
  return URL.createObjectURL(file)
}

export const formatAmountInput = (value: string | number) => {
  if (value) {
    const parts = value?.toString().split('.').slice(0, 2)

    parts[0] = parts[0]
      ?.toString()
      .replace(/[^0-9]/g, '')
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    if (parts[1]) {
      parts[1] = parts[1]
        ?.toString()
        .replace(/[^0-9]/g, '')
        .slice(0, 2)
    }

    return parts.join('.')
  } else if (value === '0') {
    return `${value}`
  }
}
export const parseAmount = (formattedNum: string) => {
  formattedNum = formattedNum?.toString()
  const numStr = formattedNum?.replace(/\s/g, '')
  return parseFloat(numStr)
}
