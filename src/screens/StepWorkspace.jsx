import { useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, ChipGroup, Field, asset } from '../components/ui.jsx'
import { AGENCY_SIZES, REGIONS, SERVICES, regionText, validateWorkspace } from '../data.js'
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
      step={2} data={data} label="Workspace" ink onStartOver={onStartOver}
      title="Tell us about your agency." sub="Let’s personalize ADSYNC for your agency."
      panel={
        <form className="dense" noValidate onSubmit={(e) => { e.preventDefault(); submit() }}>
          <Field compact label="Agency / workspace name" placeholder="e.g. Pixel & Pine Studio" autoComplete="organization" value={w.name} onChange={(e) => update({ name: e.target.value })} error={errors.name} />
          <Field compact label="Agency website" optional placeholder="www.youragency.com" inputMode="url" value={w.website} onChange={(e) => update({ website: e.target.value })} error={errors.website} />
          <ChipGroup label="Agency size" grid options={AGENCY_SIZES} value={w.size} onChange={(v) => update({ size: v })} error={errors.size} />
          <ChipGroup label="Primary services" sub="(select all that apply)" multi options={SERVICES} value={w.services} onChange={(v) => update({ services: v })} error={errors.services} />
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
