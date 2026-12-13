import type { ReactNode } from 'react'
import type { SectionBlock } from '@/lib/health-sections'

/**
 * Minimal inline markdown: **bold**, *italic* and [text](url).
 * The content is ours, but it is still parsed rather than injected as HTML.
 */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let key = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const token = m[0]
    if (token.startsWith('**')) {
      out.push(<strong key={key++}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('[')) {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
      if (link) {
        out.push(
          <a key={key++} href={link[2]} style={{ color: 'var(--p)' }}>{link[1]}</a>
        )
      } else {
        out.push(token)
      }
    } else {
      out.push(<em key={key++}>{token.slice(1, -1)}</em>)
    }
    last = m.index + token.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

const NOTE_STYLE: Record<string, { border: string; background: string }> = {
  info: { border: '1px solid var(--bd)', background: 'var(--card-bg)' },
  warn: { border: '1px solid rgba(255,155,143,.4)', background: 'rgba(255,155,143,.1)' },
  ok:   { border: '1px solid rgba(95,219,152,.4)', background: 'rgba(95,219,152,.1)' },
}

export default function HealthSections({ blocks, idPrefix = 's' }: { blocks: SectionBlock[]; idPrefix?: string }) {
  return (
    <>
      {blocks.map((block, i) => {
        const key = block.type + i
        switch (block.type) {
          case 'h2':
            return <h2 key={key} id={`${idPrefix}${i}`}>{block.text}</h2>

          case 'p':
            return <p key={key}>{inline(block.text)}</p>

          case 'ul':
            return (
              <ul key={key}>
                {block.items.map((item, j) => <li key={j}>{inline(item)}</li>)}
              </ul>
            )

          case 'ol':
            return (
              <ol key={key}>
                {block.items.map((item, j) => <li key={j}>{inline(item)}</li>)}
              </ol>
            )

          case 'table':
            return (
              <div key={key} style={{ overflowX: 'auto', margin: '18px 0' }}>
                <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.92rem' }}>
                  <thead>
                    <tr>
                      {block.head.map((h, j) => (
                        <th key={j} style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid var(--bd)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c} style={{ padding: '8px 10px', borderBottom: '1px solid var(--bd)', verticalAlign: 'top' }}>{inline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )

          case 'note': {
            const style = NOTE_STYLE[block.variant] ?? NOTE_STYLE.info
            return (
              <div key={key} style={{ ...style, borderRadius: 10, padding: '16px 18px', margin: '20px 0' }}>
                {block.text.map((t, j) => <p key={j} style={{ marginBottom: 8 }}>{inline(t)}</p>)}
              </div>
            )
          }

          case 'faq':
            return (
              <div key={key} style={{ margin: '8px 0 20px' }}>
                {block.items.map((item, j) => (
                  <details key={j} style={{ borderBottom: '1px solid var(--bd)', padding: '10px 0' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{item.q}</summary>
                    <p style={{ marginTop: 8 }}>{inline(item.a)}</p>
                  </details>
                ))}
              </div>
            )

          case 'refs':
            return (
              <ul key={key} style={{ fontSize: '0.9rem' }}>
                {block.items.map((item, j) => (
                  <li key={j} style={{ marginBottom: 6 }}>
                    {item.url ? <a href={item.url} style={{ color: 'var(--p)' }}>{item.label}</a> : item.label}
                  </li>
                ))}
              </ul>
            )

          default:
            return null
        }
      })}
    </>
  )
}
