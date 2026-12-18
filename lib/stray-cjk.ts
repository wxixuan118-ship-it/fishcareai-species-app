/**
 * 2026-12-18: the generated fish-health rows contain untranslated Chinese words
 * inside English sentences ("monitor the fish's behavior and水质"). They are
 * translated as rows are read, so every page that shows the text is fixed.
 * Text without Chinese characters is returned unchanged.
 */
const TERMS: [string, string][] = [
  ['水质', 'water quality'],
]

const CJK = /[\u3400-\u9fff]/

export function translateStrayCjk(text: string): string {
  if (!CJK.test(text)) return text
  let out = text
  for (const [term, english] of TERMS) {
    // The source often has no space beside the word, so add one where the
    // neighbour is a letter, digit or closing punctuation.
    out = out.replace(
      new RegExp(`([\\p{L}\\p{N},;:.!?)])?${term}(?=([\\p{L}\\p{N}(])?)`, 'gu'),
      (_m, before: string | undefined, after: string | undefined) =>
        `${before ? before + ' ' : ''}${english}${after ? ' ' : ''}`,
    )
  }
  return out
}

/** Applies translateStrayCjk to every string inside a row, including JSONB. */
export function cleanRow<T>(value: T): T {
  if (typeof value === 'string') return translateStrayCjk(value) as T
  if (Array.isArray(value)) return value.map(cleanRow) as T
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanRow(v)])) as T
  }
  return value
}
