import { useId, useState } from 'react'
import { asset } from './ui.jsx'

// Collapsible "Medical Prompt Builder". Self-contained: its text lives only in this
// component and is never part of the onboarding form or the saved draft.
export default function PromptBuilder() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const id = useId()
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* clipboard unavailable */ }
  }
  return (
    <section className={`builder${open ? ' is-open' : ''}`}>
      <button type="button" className="builder__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span>Medical Prompt Builder</span>
        <img className="builder__chev" alt="" src={asset('icon-chevron-down')} width="18" height="18" />
      </button>
      <div className="builder__body" id={id} hidden={!open}>
        <label className="label" htmlFor={`${id}-text`}>Your prompt</label>
        <textarea
          id={`${id}-text`} className="input builder__text" rows={4}
          placeholder="Write or paste a prompt here…" value={text} onChange={(e) => setText(e.target.value)}
        />
        <div className="builder__actions">
          <button type="button" className="link-btn" onClick={() => setText('')} disabled={!text}>Clear</button>
          <button type="button" className="small-btn" onClick={copy} disabled={!text}>{copied ? 'Copied' : 'Copy prompt'}</button>
        </div>
      </div>
    </section>
  )
}
