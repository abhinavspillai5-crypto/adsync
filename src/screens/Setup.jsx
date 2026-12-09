import { useEffect, useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { asset } from '../components/ui.jsx'
import { motionAllowed } from '../motion.js'

// Shown after the last question, before "Your agency workspace is ready": a short loading
// screen with the logo. It is a visual hand-off only; the workspace was already saved by Launch.
const STEPS = ['Saving your workspace', 'Setting up clients and projects', 'Inviting your team', 'Getting your dashboard ready']

export default function Setup({ onStartOver, onDone }) {
  const calm = !motionAllowed()
  const total = calm ? 1600 : 4200
  const [n, setN] = useState(0) // steps finished
  useEffect(() => {
    const t = STEPS.map((_, i) => setTimeout(() => setN(i + 1), (total / STEPS.length) * (i + 1) - 250))
    const done = setTimeout(onDone, total)
    return () => { t.forEach(clearTimeout); clearTimeout(done) }
  }, [])
  const pct = Math.round((n / STEPS.length) * 100)
  return (
    <OnboardingCard onStartOver={onStartOver}>
      <div className="card__body card__body--center">
        <div className="setup" role="status" aria-live="polite">
          <div className="setup__logo" aria-hidden="true">
            <i className="setup__ring" /><i className="setup__ring setup__ring--b" />
            <span className="setup__tile"><img alt="" src={asset('logo-mark')} width="58" height="58" /></span>
          </div>
          <h1 id="step-title" tabIndex={-1}>Setting up your workspace…</h1>
          <p>This only takes a moment.</p>
          <div className="setup__bar" aria-hidden="true"><i style={{ width: `${Math.max(6, pct)}%` }} /></div>
          <ul className="setup__list">
            {STEPS.map((s, i) => <li key={s} className={i < n ? 'is-done' : i === n ? 'is-now' : ''}><b aria-hidden="true">{i < n ? '✓' : ''}</b>{s}</li>)}
          </ul>
        </div>
      </div>
    </OnboardingCard>
  )
}
