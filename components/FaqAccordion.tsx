import type { FaqItem } from '@/types/species'

interface Props {
  items: FaqItem[]
}

/**
 * Native <details> rather than a JS accordion: the answers are in the HTML on
 * first paint, so they are indexable and survive a failed hydration. The old
 * client component only mounted the open answer, which kept every FAQ answer out
 * of the DOM.
 */
export default function FaqAccordion({ items }: Props) {
  return (
    <div>
      {items.map((item, i) => (
        <details key={i} className="fqi">
          <summary className="fqq">{item.q}</summary>
          <div className="fqa">{item.a}</div>
        </details>
      ))}
    </div>
  )
}
