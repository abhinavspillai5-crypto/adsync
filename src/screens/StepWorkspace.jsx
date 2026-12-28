import { useEffect, useRef, useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, Field, asset } from '../components/ui.jsx'
import { REGIONS, regionText, validateWorkspace } from '../data.js'
import { friendly } from '../lib/supabase.js'
import { focusFirstError } from './focus.js'

export default function StepWorkspace({ data, set, onBack, onLaunch, onSignIn, onStartOver }) {
  const w = data.workspace
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const [editRegion, setEditRegion] = useState(false)
  const update = (patch) => {
    const next = { ...w, ...patch }
    set({ workspace: next })
    if (tried) setErrors(validateWorkspace(next))
  }
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null) // { text, signin? }
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  // The last step: it saves the workspace, and only a successful save moves on.
  const submit = async () => {
    if (busy) return
    const e = validateWorkspace(w)
    setErrors(e); setTried(true)
    if (Object.keys(e).length) { focusFirstError(); return }
    setBusy(true); setNote(null)
    try { await onLaunch() } catch (x) {
      if (alive.current) setNote({ text: x.action === 'signin' ? x.message : `Your workspace wasn’t saved. ${friendly(x).text}`, signin: x.action === 'signin' })
    } finally { if (alive.current) setBusy(false) }
  }
  const region = REGIONS[w.region]

  return (
    <OnboardingCard
      step={2} of={2} label="Your agency" ink onStartOver={onStartOver}
      title="What’s your agency called?" sub="That’s all we need. You can start right after this."
      panel={
        <form className="dense one-q" noValidate onSubmit={(e) => { e.preventDefault(); submit() }}>
          <Field compact label="Agency name" placeholder="e.g. Pixel & Pine Studio" autoComplete="organization" value={w.name} onChange={(e) => update({ name: e.target.value })} error={errors.name} />
          <div className="field field--compact">
            <div className="label" id="region-label">Region &amp; Currency</div>
            {editRegion ? (
              <div className="select-wrap">
                <select
                  aria-labelledby="region-label" className="input input--pill" autoFocus value={w.region}
                  onChange={(e) => { update({ region: Number(e.target.value), regionDetected: false }); setEditRegion(false) }}
                  onBlur={() => setEditRegion(false)}
                >
                  {REGIONS.map((r, i) => <option key={r.tz} value={i}>{regionText(r)}</option>)}
                </select>
                <img alt="" src={asset('icon-chevron-down')} width="18" height="18" />
              </div>
            ) : (
              <div className="region">
                <span className="region__text">
                  {regionText(region)}
                  {w.regionDetected && <span className="tag">Auto-detected</span>}
                </span>
                <button type="button" className="small-btn" onClick={() => setEditRegion(true)} aria-label="Change region and currency">Change</button>
              </div>
            )}
          </div>
          {note && <div className="social__note social__note--error" role="alert"><span>{note.text}</span>{note.signin && <> <button type="button" className="link-btn" onClick={onSignIn}>Sign in</button></>}</div>}
          <button type="submit" hidden />
        </form>
      }
      actions={<><BackButton onClick={onBack} /><button type="button" className="btn btn--primary" onClick={submit} disabled={busy} aria-busy={busy ? 'true' : undefined}>{busy ? 'Saving…' : 'Start using ADSYNC'}</button></>}
    />
  )
}
