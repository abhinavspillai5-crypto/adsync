import { useEffect, useRef } from 'react'

// Large preview of an asset: cover, details and a way into its review. Closes on Escape, backdrop or button;
// focus moves into the dialog, stays inside it, and goes back to the card that opened it.
export default function AssetPreview({ title, meta, status, client, cover, actions, onClose, returnTo }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const prev = returnTo?.current || document.activeElement
    el?.querySelector('[data-autofocus]')?.focus()
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
      if (e.key !== 'Tab' || !el) return
      const f = [...el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent !== null)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', k, true)
    return () => { window.removeEventListener('keydown', k, true); prev?.focus?.() }
  }, [onClose, returnTo])
  return (
    <div className="scrim" onClick={onClose}>
      <div ref={ref} className="dialog dp-dialog dp-preview" role="dialog" aria-modal="true" aria-labelledby="ap-title" onClick={(e) => e.stopPropagation()}>
        <div className="dp-preview__art">{cover}</div>
        <div className="dp-preview__head">
          <h2 id="ap-title">{title}</h2>
          {status}
        </div>
        <p className="dp-muted">{meta}</p>
        <p className="dp-muted">{client}</p>
        <div className="dialog__actions">
          {actions}
          <button type="button" className="btn btn--back btn--small" data-autofocus onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
