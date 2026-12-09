import { useEffect, useRef } from 'react'

// Change blindness: people routinely miss a number or status that changes on its own, so the
// thing that changed gets a short highlight (colour only, no movement, so it is fine with reduced motion).
// <Flash value={n}>…</Flash> stays still on first render and highlights whenever `value` changes.
export function Flash({ value, children, as: Tag = 'span', className = '' }) {
  const prev = useRef(value)
  const changed = prev.current !== value
  useEffect(() => { prev.current = value })
  // the key restarts the CSS animation each time the value changes
  return <Tag key={String(value)} className={`${className}${changed ? ' chg' : ''}`.trim() || undefined}>{children}</Tag>
}

// Middle truncation: a long file name or address keeps its start and its ending, so
// "brand-guidelines-final-v3.pdf" reads "brand-guidelin…-v3.pdf" instead of losing the extension.
export function MiddleText({ text, keep = 8, className = '' }) {
  const s = String(text ?? '')
  const tail = Math.min(keep, Math.floor(s.length / 2))
  return (
    <span className={`mt ${className}`.trim()} title={s}>
      <span className="mt-a">{s.slice(0, s.length - tail)}</span>
      <span className="mt-b">{s.slice(s.length - tail)}</span>
    </span>
  )
}
