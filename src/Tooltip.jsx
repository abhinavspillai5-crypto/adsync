import { useEffect, useRef, useState } from 'react'

// One tooltip for every icon on the site. It listens for hover / keyboard focus on:
//   - anything with data-tip="…" (data-tip-side="right|bottom|top" picks the side), and
//   - icon-only buttons and links: a control with an aria-label and no visible text.
// The label is the same text screen readers already get, so nothing is announced twice
// (the tooltip is aria-hidden). It is drawn in one fixed layer, so no card or sidebar can clip it.
const SELECTOR = '[data-tip], button[aria-label], a[aria-label], [role="button"][aria-label]'
const SKIP = '.dash-scrim, .dash-pop-scrim, .scrim, .cal-scrim, [aria-hidden="true"]'

function labelOf(el) {
  if (el.matches(SKIP)) return ''
  const tip = el.getAttribute('data-tip')
  if (tip != null) return tip
  if (el.textContent.trim()) return '' // it already has a visible label
  return el.getAttribute('aria-label') || ''
}

export default function Tooltip() {
  const [tip, setTip] = useState(null) // { text, rect, side }
  const [pos, setPos] = useState(null)
  const box = useRef(null)
  const timer = useRef(0)
  const current = useRef(null)

  useEffect(() => {
    const hide = () => { clearTimeout(timer.current); current.current = null; setTip(null); setPos(null) }
    const show = (el, delay) => {
      const text = labelOf(el)
      if (!text) return
      current.current = el
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        if (!el.isConnected) return
        setPos(null)
        setTip({ text, rect: el.getBoundingClientRect(), side: el.getAttribute('data-tip-side') || 'bottom' })
      }, delay)
    }
    const over = (e) => {
      if (e.pointerType === 'touch') return
      const el = e.target.closest?.(SELECTOR)
      if (!el || el === current.current) return
      hide(); show(el, 380)
    }
    const out = (e) => {
      const el = current.current
      if (el && !el.contains(e.relatedTarget)) hide()
    }
    const focus = (e) => {
      if (!e.target.matches?.(':focus-visible')) return
      const el = e.target.closest?.(SELECTOR)
      if (el) { hide(); show(el, 0) }
    }
    const key = (e) => { if (e.key === 'Escape') hide() }
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', out)
    document.addEventListener('pointerdown', hide, true)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', hide)
    document.addEventListener('keydown', key)
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    return () => {
      clearTimeout(timer.current)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('pointerdown', hide, true)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', hide)
      document.removeEventListener('keydown', key)
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
    }
  }, [])

  // Place it once it is measured: on the chosen side, flipped if it would leave the screen
  useEffect(() => {
    if (!tip || !box.current) return
    const { width: w, height: h } = box.current.getBoundingClientRect()
    const r = tip.rect
    const gap = 10
    let side = tip.side
    if (side === 'bottom' && r.bottom + gap + h > innerHeight - 6) side = 'top'
    if (side === 'top' && r.top - gap - h < 6) side = 'bottom'
    if (side === 'right' && r.right + gap + w > innerWidth - 6) side = 'top'
    let x, y
    if (side === 'right') { x = r.right + gap; y = r.top + r.height / 2 - h / 2 }
    else { x = r.left + r.width / 2 - w / 2; y = side === 'top' ? r.top - gap - h : r.bottom + gap }
    x = Math.max(6, Math.min(x, innerWidth - w - 6))
    y = Math.max(6, Math.min(y, innerHeight - h - 6))
    setPos({ x, y, side })
  }, [tip])

  if (!tip) return null
  return (
    <div
      ref={box} className={`tip${pos ? ' is-in' : ''}`} data-side={pos?.side || tip.side} aria-hidden="true"
      style={{ left: pos?.x ?? 0, top: pos?.y ?? 0 }}
    >
      {tip.text}
    </div>
  )
}
