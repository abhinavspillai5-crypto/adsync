import { useEffect, useRef, useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, asset } from '../components/ui.jsx'
import { REGIONS, validateAccount, validateWorkspace } from '../data.js'
import { friendly } from '../lib/supabase.js'

function Summary({ title, text, onEdit }) {
  return (
    <div className="summary">
      <div className="summary__text"><b>{title}</b><span>{text}</span></div>
      <button type="button" className="edit" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>Edit</button>
    </div>
  )
}

export default function StepReview({ data, go, onBack, onLaunch, onSignIn, onStartOver }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null) // { text, signin? }
  const alive = useRef(true)
  useEffect(() => () => { alive.current = false }, [])
  // onLaunch may save to the account first; only a successful save moves on to Ready.
  const launch = async () => {
    if (busy) return
    setBusy(true); setError(null)
    try {
      await onLaunch()
    } catch (e) {
      if (alive.current) setError({ text: e.action === 'signin' ? e.message : `Your workspace wasn’t saved. ${friendly(e).text}`, signin: e.action === 'signin' })
    } finally {
      if (alive.current) setBusy(false)
    }
  }
  const { account: a, workspace: w, team } = data
  const r = REGIONS[w.region]
  const missing = [
    Object.keys(validateAccount(a)).length && 'account',
    Object.keys(validateWorkspace(w)).length && 'workspace',
  ].filter(Boolean)
  const roles = [...new Set(team.invites.map((i) => i.role))].join(', ')
  const n = team.invites.length

  return (
    <OnboardingCard
      step={5} label="Review & Launch" ink onStartOver={onStartOver}
      title="Your workspace is almost ready!" sub="Review your setup. You can change anything later in Settings."
      panel={
        <>
          {missing.length ? (
            <p className="status status--warn" role="status">Finish your {missing.join(' and ')} details to launch</p>
          ) : (
            <p className="status" role="status">
              <img alt="" src={asset('icon-check-green')} width="16" height="16" />
              All required steps complete
            </p>
          )}
          <Summary
            title="Account" onEdit={() => go('account')}
            text={[a.name || 'Name missing', a.email || 'email missing', a.role || 'role missing', (a.provider === 'google' || a.provider === 'apple') && `via ${a.provider === 'google' ? 'Google' : 'Apple'}`].filter(Boolean).join(' · ')}
          />
          <Summary
            title="Workspace" onEdit={() => go('workspace')}
            text={[w.name || 'Name missing', w.size || 'size missing', r.country, r.cur].join(' · ')}
          />
          <Summary
            title="Team" onEdit={() => go('team')}
            text={n ? `${n} teammate${n > 1 ? 's' : ''} ready to invite · ${roles}` : 'No invites yet · you can invite your team from the dashboard'}
          />
          <div className="defaults-note">
            <img alt="" src={asset('icon-sparkle')} width="22" height="22" />
            <div>
              <b>Smart defaults applied</b>
              <span>Preferences are pre-set for you. Change anytime in Settings.</span>
            </div>
          </div>
          {error && (
            <div className="social__note social__note--error" role="alert">
              <span>{error.text}</span>
              {error.signin && <> <button type="button" className="link-btn" onClick={onSignIn}>Sign in</button></>}
            </div>
          )}
          <p className="fineprint">No credit card needed · Takes you straight to your dashboard</p>
        </>
      }
      actions={
        <>
          <BackButton onClick={onBack} />
          <button
            type="button" className="btn btn--primary btn--small"
            onClick={() => (missing.length ? go(missing[0]) : launch())} disabled={busy} aria-busy={busy ? 'true' : undefined}
          >
            {missing.length ? `Finish ${missing[0]} details` : busy ? 'Launching…' : 'Launch my workspace'}
          </button>
        </>
      }
    />
  )
}
