/**
 * 2026-12-18: the generated fish-health rows contain untranslated Chinese words
 * inside English sentences ("monitor the fish's behavior and水质"). They are
 * translated as rows are read, so every page that shows the text is fixed.
 * Text without Chinese characters is returned unchanged.
 */
// Longest first: whole sentences and phrases before the single words inside them.
const TERMS: [string, string][] = [
  ['不正确的捞鱼方式或频繁的捞鱼可能导致鱼体受伤，为真菌入侵提供机会。', 'Netting fish roughly or too often can injure them and give fungus a way in.'],
  ['拥挤的鱼缸环境会增加鱼类间的接触，提高疾病传播的风险。', 'A crowded tank increases contact between fish and raises the risk of disease spreading.'],
  ['拥挤的鱼缸环境可能导致水质恶化，增加真菌感染的风险。', 'A crowded tank can lower water quality and raise the risk of fungal infection.'],
  ['水温或pH值的突然变化可能引起鱼类应激，导致免疫力下降。', 'Sudden changes in water temperature or pH can stress fish and weaken their immune system.'],
  ['营养不均衡的饮食可能导致鱼体免疫力下降，增加感染风险。', 'An unbalanced diet can weaken the immune system and raise the risk of infection.'],
  ['争斗痕迹或藏身之处，可能表明鱼因压力而呼吸困难。', "signs of fighting or hiding, which may mean that stress is affecting the fish's breathing."],
  ['争斗痕迹、隐藏或躲藏行为等。', 'signs of fighting, hiding or other withdrawn behavior.'],
  ['Injury or寄生虫 Infection', 'Injury or Parasite Infection'],
  ['寄生虫 (parasites)', 'parasites'],
  ['鳍修复产品 (fin repair product)', 'fin repair product'],
  ['复发 (relapse)', 'a relapse'],
  ['over拥挤 conditions', 'overcrowded conditions'],
  ['over拥挤', 'overcrowding'],
  ['烂烂的鳍边缘', 'ragged fin edges'],
  ['硝酸盐去除剂', 'nitrate remover'],
  ['鳍修复膏', 'fin repair ointment'],
  ['鳍修复', 'fin repair'],
  ['滴定法', 'titration test'],
  ['寄生虫', 'parasite'],
  ['水质', 'water quality'],
  ['拒食', 'refusal to eat'],
  ['复发', 'a relapse'],
  ['刮片', 'scraping'],
  ['隔离', 'isolation'],
  ['新手', 'beginner'],
  ['鳍', 'fin'],
]

const CJK = /[\u3400-\u9fff]/
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function translateStrayCjk(text: string): string {
  if (!CJK.test(text)) return text
  let out = text
  for (const [term, english] of TERMS) {
    // The source often has no space beside the word, so add one where the
    // neighbour is a letter, digit or closing punctuation.
    out = out.replace(
      new RegExp(`([\\p{L}\\p{N},;:.!?)])?${escapeRegExp(term)}(?=([\\p{L}\\p{N}(])?)`, 'gu'),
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
