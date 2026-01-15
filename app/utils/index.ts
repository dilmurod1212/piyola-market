export function cleanHTMLContent(htmlString: string) {
  if (!htmlString) return ''

  let clean = htmlString.replace(/&nbsp;/g, ' ')

  clean = clean.replace(/\s+/g, ' ')

  clean = clean.replace(/>\s+</g, '><')

  return clean.trim()
}
