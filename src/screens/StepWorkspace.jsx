import { useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, Field, asset } from '../components/ui.jsx'
import { REGIONS, regionText, validateWorkspace } from '../data.js'
import { focusFirstError } from './focus.js'

export default function StepWorkspace({ data, set, onBack, onNext, onStartOver }) {
  const w = data.workspace
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const [editRegion, setEditRegion] = useState(false)
  const update = (patch) => {
    const next = { ...w, ...patch }
    set({ workspace: next })
    if (tried) setErrors(validateWorkspace(next))
  }
  const submit = () => {
    const e = validateWorkspace(w)
    setErrors(e); setTried(true)
    if (Object.keys(e).length) focusFirstError()
    else onNext()
  }
  const region = REGIONS[w.region]

  return (
    <OnboardingCard
      step={2} of={3} label="Your agency" ink onStartOver={onStartOver}
      title="What’s your agency called?" sub="This is the name your team and clients will see."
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
          <button type="submit" hidden />
        </form>
      }
      actions={<><BackButton onClick={onBack} /><button type="button" className="btn btn--primary" onClick={submit}>Continue</button></>}
    />
  )
}
