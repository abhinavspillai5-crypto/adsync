import { useEffect, useRef, useState } from 'react'
import { MiddleText } from '../components/Flash.jsx'

// "Send to client": shows the email that would go out. The public demo never sends anything.
export default function SendDialog({ to, name, subject, attachment, onClose, onSent }) {
  const [msg, setMsg] = useState(`Hi ${name.split(' ')[0]},\n\nPlease find ${attachment} attached.\n\nThanks,\nThe Adsync team`)
  const ref = useRef(null)
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="scrim" onClick={onClose}>
      <form ref={ref} className="dialog dp-dialog" role="dialog" aria-modal="true" aria-labelledby="sd-title" onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); onSent(); onClose() }}>
        <h2 id="sd-title">Send to client</h2>
        <p>Preview of the email. In the public demo nothing is sent. A live workspace needs an email service connected first.</p>
        <label className="dp-field"><span>To</span><input value={to} readOnly /></label>
        <label className="dp-field"><span>Subject</span><input value={subject} readOnly /></label>
        <label className="dp-field"><span>Message</span><textarea rows={5} value={msg} maxLength={1000} onChange={(e) => setMsg(e.target.value)} autoFocus /></label>
        <p className="dp-muted dp-attach">📎 <MiddleText text={attachment} keep={9} /></p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--back btn--small" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--pill">Send (demo)</button>
        </div>
      </form>
    </div>
  )
}
