/** "a" or "an" by sound: an Oscar, an X-Ray Tetra, an 8-cm fish, but a Unicorn Tang. */
export function articleFor(phrase: string): 'a' | 'an' {
  const p = phrase.trim()
  if (/^uni(?!n)/i.test(p)) return 'a'
  return /^(?:[aeiou]|x-|8|11\b|18\b)/i.test(p) ? 'an' : 'a'
}

export function withArticle(phrase: string): string {
  return `${articleFor(phrase)} ${phrase}`
}

/** Same, for the start of a sentence. */
export function withArticleCap(phrase: string): string {
  return withArticle(phrase).replace(/^a/, 'A')
}
