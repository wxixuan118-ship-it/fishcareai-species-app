import React from 'react'

/**
 * Safely renders inline Markdown emphasis (`**bold**` and `*italic*`) stored in
 * Postgres text/JSONB columns as real React `<strong>` / `<em>` nodes.
 * Leaves plain text untouched and avoids raw HTML injection.
 */
const TOKEN_RE = /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g

export default function FormattedText({ text }: { text: string }) {
  if (!text || !text.includes('*')) return <>{text}</>

  const parts = text.split(TOKEN_RE)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={i}>{part.slice(2, -2)}</strong>
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={i}>{part.slice(1, -1)}</em>
        }
        return <React.Fragment key={i}>{part}</React.Fragment>
      })}
    </>
  )
}
