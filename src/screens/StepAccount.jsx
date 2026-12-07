import { useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, ChipGroup, Field } from '../components/ui.jsx'
import { JOB_ROLES, passwordStrength, validateAccount } from '../data.js'
import { focusFirstError } from './focus.js'
import SocialSignIn from '../components/SocialSignIn.jsx'

const METER = ['transparent', 'var(--adsync-risk-soft)', 'var(--adsync-warning)', '#8f8bf6', '#4caf8e']

export default function StepAccount({ data, set, onBack, onNext, onStartOver }) {
  const a = data.account
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const update = (k, v) => {
    const next = { ...a, [k]: v }
    set({ account: next })
    if (tried) setErrors(validateAccount(next))
  }
  const strength = passwordStrength(a.password)
  // A verified Google / Apple profile fills name and email; the typed name wins if there is one.
  const linkProfile = (p) => {
    const next = { ...a, name: a.name.trim() || p.name, email: p.email, provider: p.provider, password: '', confirm: '' }
    set({ account: next })
    if (tried) setErrors(validateAccount(next))
  }
  const unlink = () => { const next = { ...a, provider: null }; set({ account: next }); if (tried) setErrors(validateAccount(next)) }
  const submit = () => {
    const e = validateAccount(a)
    setErrors(e); setTried(true)
    if (Object.keys(e).length) focusFirstError()
    else onNext()
  }

  return (
    <OnboardingCard
      step={1} data={data} label="Account" onStartOver={onStartOver}
      title="Let’s create your account." sub="Start building your agency workspace."
      panel={
        <form noValidate onSubmit={(e) => { e.preventDefault(); submit() }}>
          <SocialSignIn account={a} onProfile={linkProfile} onUnlink={unlink} />
          <Field label="Full name" placeholder="e.g. Lucia Caminos" autoComplete="name" value={a.name} onChange={(e) => update('name', e.target.value)} error={errors.name} />
          <Field label="Work email" type="email" placeholder="name@agency.com" autoComplete="email" value={a.email} onChange={(e) => update('email', e.target.value)} error={errors.email} readOnly={Boolean(a.provider)} />
          {!a.provider && <>
          <Field
            label="Password" type="password" placeholder="Min. 8 characters" autoComplete="new-password"
            value={a.password} onChange={(e) => update('password', e.target.value)} error={errors.password}
            hint={!errors.password && (
              <div className="hint-row">
                <span className="hint" aria-live="polite">{strength.label ? `Password strength: ${strength.label}` : 'Use 8+ characters with a number'}</span>
                <span className="meter" aria-hidden="true"><span style={{ width: `${strength.score * 25}%`, background: METER[strength.score] }} /></span>
              </div>
            )}
          />
          <Field label="Confirm password" type="password" placeholder="Repeat password" autoComplete="new-password" value={a.confirm} onChange={(e) => update('confirm', e.target.value)} error={errors.confirm} />
          </>}
          <ChipGroup label="Job role" options={JOB_ROLES} value={a.role} onChange={(v) => update('role', v)} error={errors.role} />
          <button type="submit" hidden />
        </form>
      }
      actions={<><BackButton onClick={onBack} /><button type="button" className="btn btn--primary" onClick={submit}>Continue</button></>}
    />
  )
}
