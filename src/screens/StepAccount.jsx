import { useEffect, useRef, useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, ChipGroup, Field } from '../components/ui.jsx'
import { EMAIL_RE, JOB_ROLES, passwordStrength, validateAccount } from '../data.js'
import { focusFirstError } from './focus.js'
import SocialSignIn from '../components/SocialSignIn.jsx'
import { friendly, passwordReset, signIn, signOut, signUp } from '../lib/supabase.js'

const METER = ['transparent', 'var(--adsync-risk-soft)', 'var(--adsync-warning)', '#8f8bf6', '#4caf8e']
const VIA = { google: 'Google', apple: 'Apple', email: 'email' }

// cloud: Supabase accounts are on (see src/lib/supabase.js). Without it the step works as the
// original prototype: details are kept in this browser only.
export default function StepAccount({ data, set, onBack, onNext, onStartOver, cloud, session, mode = 'signup', setMode, onSignedIn }) {
  const a = data.account
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null) // { tone: 'info' | 'error', text, action? }
  const [signinPw, setSigninPw] = useState('') // sign-in password stays in this component only
  const alive = useRef(true)
  useEffect(() => () => { alive.current = false }, [])

  const signingIn = cloud && !session && mode === 'signin'
  const signedIn = cloud && Boolean(session)

  const update = (k, v) => {
    const next = { ...a, [k]: v }
    set({ account: next })
    if (tried) setErrors(signingIn ? signinErrors(next.email, signinPw) : validateAccount(next))
  }
  const strength = passwordStrength(a.password)
  // A verified Google / Apple profile fills name and email; the typed name wins if there is one.
  const linkProfile = (p) => {
    const next = { ...a, name: a.name.trim() || p.name, email: p.email, provider: p.provider, password: '', confirm: '' }
    set({ account: next })
    if (tried) setErrors(validateAccount(next))
  }
  const unlink = () => { const next = { ...a, provider: null }; set({ account: next }); if (tried) setErrors(validateAccount(next)) }
  const switchMode = (m) => { setMode?.(m); setErrors({}); setTried(false); setNote(null); setSigninPw('') }

  const submit = async () => {
    if (busy) return
    if (signingIn) {
      const e = signinErrors(a.email, signinPw)
      setErrors(e); setTried(true)
      if (Object.keys(e).length) { focusFirstError(); return }
      setBusy(true); setNote(null)
      try {
        const s = await signIn({ email: a.email, password: signinPw })
        if (!alive.current) return
        setSigninPw('')
        await onSignedIn(s)
      } catch (err) {
        if (alive.current) setNote({ tone: 'error', text: friendly(err).text })
      } finally {
        if (alive.current) setBusy(false)
      }
      return
    }

    const e = validateAccount(a)
    setErrors(e); setTried(true)
    if (Object.keys(e).length) { focusFirstError(); return }
    if (!cloud || signedIn) { onNext(); return }

    // Create the account for real. Only continue once Supabase has actually returned a session.
    setBusy(true); setNote(null)
    try {
      const r = await signUp({ email: a.email, password: a.password, name: a.name, role: a.role })
      if (!alive.current) return
      if (r.session) {
        await onSignedIn(r.session, { next: true })
      } else {
        set({ account: { ...a, password: '', confirm: '' } })
        setNote({ tone: 'info', text: `Almost there: we sent a confirmation link to ${a.email.trim()}. Open it to activate your account, then sign in to continue.`, action: 'signin' })
      }
    } catch (err) {
      if (!alive.current) return
      const f = friendly(err)
      if (f.kind === 'exists') { switchMode('signin'); setNote({ tone: 'info', text: f.text }) }
      else setNote({ tone: 'error', text: f.text })
    } finally {
      if (alive.current) setBusy(false)
    }
  }

  const noteEl = note && (
    <div className={`social__note social__note--${note.tone}${note.action ? ' social__note--ask' : ''}`} role={note.tone === 'error' ? 'alert' : 'status'}>
      <span>{note.text}</span>
      {note.action === 'signin' && (
        <span className="social__choices"><button type="button" className="small-btn" onClick={() => switchMode('signin')}>Sign in</button></span>
      )}
    </div>
  )

  const primaryLabel = busy
    ? (signingIn ? 'Signing in…' : signedIn ? 'Opening next step…' : 'Creating account…')
    : signingIn ? 'Sign in' : 'Continue'

  return (
    <OnboardingCard
      step={1} of={2} label="Account" onStartOver={onStartOver}
      title={signingIn ? 'Welcome back.' : 'Let’s create your account.'}
      sub={signingIn ? 'Sign in to pick up your agency workspace.' : 'Start building your agency workspace.'}
      panel={
        <form noValidate onSubmit={(e) => { e.preventDefault(); submit() }} aria-busy={busy ? 'true' : undefined}>
          {signedIn ? (
            <div className="social social--linked" role="status">
              <span className="social__who"><b>Signed in{VIA[a.provider] && a.provider !== 'email' ? ` with ${VIA[a.provider]}` : ''}</b><span>{session.user.email}</span></span>
              <button type="button" className="small-btn" onClick={() => signOut()}>Sign out</button>
            </div>
          ) : (
            <SocialSignIn account={a} onProfile={linkProfile} onUnlink={unlink} cloud={cloud} providers={cloud ? ['google'] : undefined} signin={signingIn} />
          )}
          {noteEl}
          {signingIn ? (
            <>
              <Field label="Email" type="email" placeholder="name@agency.com" autoComplete="email" value={a.email} onChange={(e) => update('email', e.target.value)} error={errors.email} />
              <Field
                label="Password" type="password" placeholder="Your password" autoComplete="current-password"
                value={signinPw} onChange={(e) => { setSigninPw(e.target.value); if (tried) setErrors(signinErrors(a.email, e.target.value)) }} error={errors.password}
              />
              <p className="fineprint"><button type="button" className="link-btn" onClick={() => passwordReset.open(a.email, 'account')}>Forgot password?</button></p>
              <p className="fineprint">New to ADSYNC? <button type="button" className="link-btn" onClick={() => switchMode('signup')}>Create an account</button></p>
            </>
          ) : (
            <>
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
              {cloud && !signedIn && (
                <p className="fineprint">Already have an account? <button type="button" className="link-btn" onClick={() => switchMode('signin')}>Sign in</button></p>
              )}
            </>
          )}
          <button type="submit" hidden />
        </form>
      }
      actions={
        <>
          <BackButton onClick={onBack} />
          <button type="button" className="btn btn--primary" onClick={submit} disabled={busy} aria-busy={busy ? 'true' : undefined}>{primaryLabel}</button>
        </>
      }
    />
  )
}

function signinErrors(email, pw) {
  const e = {}
  if (!email.trim()) e.email = 'Enter your email.'
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email, like name@agency.com.'
  if (!pw) e.password = 'Enter your password.'
  return e
}
