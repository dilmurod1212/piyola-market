export function cleanHTMLContent(htmlString) {
  if (!htmlString) return ''

  // 1. &nbsp; belgilarini oddiy bo'shliq (space) bilan almashtirish
  let clean = htmlString.replace(/&nbsp;/g, ' ')

  // 2. Bir nechta ketma-ket kelgan bo'shliqlarni bittaga keltirish (ixtiyoriy)
  clean = clean.replace(/\s+/g, ' ')

  // 3. Taglar orasidagi ortiqcha bo'shliqlarni tozalash (masalan: "> <" -> "><")
  clean = clean.replace(/>\s+</g, '><')

  // 4. Oxiridagi va boshidagi bo'shliqlarni olib tashlash
  return clean.trim()
}
