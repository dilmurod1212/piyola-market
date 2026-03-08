export const placeholderImg
  = 'data:image/webp;base64,UklGRpgBAABXRUJQVlA4IIwBAAAQCgCdASpoAJEAAAAAJaW7hdJCJbrcA9K2doMnjTaJjTaJiW8SDws7CiUgcATXOyqJNEx7pJs+NPcfehP31Q463102MRVreQ3U7njS16fMnjTaJjTaJjTVgAD+//u8iQDUaEFdtPGABiN//FGi1ysUdI2aGkuQkTKM+zDKaeKj1BSdj83MZwb3xRg7+CsWDzA4iJRhYr+AQqm5+o+6/pTNS8zlOTGkHzPjOpx1fobhvf7305kPVb+F8QiV0kMttk3ja06CaGxk7hp+lKD/gT4p87L1QSD/gnaDTCG/Ad52WY7/5uaNwHNJriTDIbj7/Pin/h3n5nrpkiDSY5CYS7LGE0x+XNJuIigAj0dlbe4B/DQeU3ZpSTBafFosxWtFgKuis4waTSM0b3+Bx9ANBgDgCJNj8e9TnpQaCOoyPsX1FfaPcCq+jGq+Xdzt8R1WYCfqqtCjgettEYe+wAVy/tP9jlWbiU+TXA/8aDn69zBHM3g+rehyiw7glVseGiUq1dt51HAYPi4uAAAAAAA='

export function cleanHTMLContent(htmlString: string) {
  if (!htmlString) return ''

  let clean = htmlString.replace(/&nbsp;/g, ' ')

  clean = clean.replace(/\s+/g, ' ')

  clean = clean.replace(/>\s+</g, '><')

  return clean.trim()
}

export function formatAmount(number: number | string) {
  if (!number) return ''

  const cleanNumber = Math.floor(Number(number))

  return cleanNumber.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
export function remove998Prefix(phone: string | number | undefined): string {
  if (!phone) return ''
  const phoneStr = String(phone)

  if (phoneStr.startsWith('998')) {
    return phoneStr.slice(3)
  }

  return phoneStr
}
export function formatPhone(phone: string | undefined): string {
  if (!phone) return ''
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

export const formatAmountInput = (value: string | number | undefined) => {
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
export const parseAmount = (formattedNum: string | undefined) => {
  if (!formattedNum) return 0
  formattedNum = formattedNum?.toString()
  const numStr = formattedNum?.replace(/\s/g, '')
  return parseFloat(numStr)
}

export const formatDateInput = (val: string | undefined, maxYear: number = 100) => {
  if (!val) return val

  let [d, m, y] = val.split('/')

  const day = Number(d)
  const month = Number(m)
  const year = Number(y)

  const currentYear = new Date().getFullYear()
  const customYear = currentYear - maxYear

  // 🔹 OY (01–12)
  if (m && month > 12) {
    m = '12'
  }

  // 🔹 YIL (1900 – hozirgi yil)
  if (y && year > currentYear) {
    y = String(currentYear)
  }

  if (y && year < customYear && year.toString().length === 4) {
    y = customYear.toString()
  }

  // 🔹 KUN (oy va yilga qarab)
  if (d && m && y) {
    const maxDays = new Date(Number(y), Number(m), 0).getDate()
    if (day > maxDays) {
      d = String(maxDays).padStart(2, '0')
    }
  } else if (d && day > 31) {
    d = '31'
  }

  return [d, m, y].filter(Boolean).join('/')
}
