import { useEffect, useRef, useState } from 'react'
import { PROVIDERS, signInWith } from '../auth/social.js'
import { friendly, signInWithProvider } from '../lib/supabase.js'

// Official marks: Google "G" (four-colour) and the Apple logo, drawn to their brand geometry.
const GoogleMark = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)
const AppleMark = () => (
  <svg width="18" height="20" viewBox="0 0 814 1000" aria-hidden="true">
    <path fill="currentColor" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z" />
  </svg>
)
const MARK = { google: <GoogleMark />, apple: <AppleMark /> }

// Google / Apple buttons for the Account step. Reports a verified profile through onProfile;
// never marks anyone as signed in unless the provider actually returned a profile.
// cloud: Supabase handles the sign-in instead. The browser goes to Google / Apple and comes back
// signed in (or with an error); App picks the session up on return.
export default function SocialSignIn({ account, onProfile, onUnlink, cloud, signin, providers = ['google', 'apple'], returnTo = 'account' }) {
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState(null) // { tone: 'info' | 'error', text }
  const [conflict, setConflict] = useState(null) // a provider profile whose email differs from the typed one
  const busyRef = useRef(false)
  const alive = useRef(true)
  useEffect(() => () => { alive.current = false }, [])

  const start = async (id) => {
    if (busyRef.current) return // one sign-in at a time, no double submits
    busyRef.current = true
    setBusy(id); setMsg(null); setConflict(null)
    if (cloud) {
      try {
        await signInWithProvider(id, returnTo) // navigates away on success; keep the busy state
        return
      } catch (e) {
        if (!alive.current) return
        setMsg({ tone: 'error', text: friendly(e).text })
        busyRef.current = false
        setBusy('')
        return
      }
    }
    try {
      const profile = await signInWith(id)
      if (!alive.current) return
      const typed = account.email.trim().toLowerCase()
      if (typed && typed !== profile.email.toLowerCase()) setConflict(profile)
      else onProfile(profile)
    } catch (e) {
      if (!alive.current) return
      const text = e.kind === 'cancelled' ? `${e.message} You can try again or use your email below.` : e.message || 'Sign-in didn’t complete. Try again.'
      setMsg({ tone: e.kind === 'cancelled' || e.kind === 'unconfigured' ? 'info' : 'error', text })
    } finally {
      busyRef.current = false
      if (alive.current) setBusy('')
    }
  }

  if (!cloud && account.provider && PROVIDERS[account.provider]) {
    const p = PROVIDERS[account.provider]
    return (
      <div className="social social--linked" role="status">
        <span className="social__mark">{MARK[account.provider]}</span>
        <span className="social__who"><b>Signed in with {p.name}</b><span>{account.email}</span></span>
        <button type="button" className="small-btn" onClick={onUnlink}>Use email instead</button>
      </div>
    )
  }

  return (
    <div className="social">
      <div className={`social__row${providers.length === 1 ? ' social__row--one' : ''}`}>
        {providers.map((id) => (
          <button
            key={id} type="button"
            className={`social-btn social-btn--${id}${busy === id ? ' is-busy' : ''}`}
            onClick={() => start(id)} disabled={Boolean(busy)} aria-busy={busy === id ? 'true' : undefined}
          >
            {busy === id ? <span className="social-btn__spinner" aria-hidden="true" /> : MARK[id]}
            <span>{busy === id ? `Connecting to ${PROVIDERS[id].name}…` : `Continue with ${PROVIDERS[id].name}`}</span>
          </button>
        ))}
      </div>
      {conflict && (
        <div className="social__note social__note--ask" role="alert">
          <span>You entered <b>{account.email}</b>, but your {PROVIDERS[conflict.provider].name} account is <b>{conflict.email}</b>. Which should ADSYNC use?</span>
          <span className="social__choices">
            <button type="button" className="small-btn" onClick={() => { onProfile(conflict); setConflict(null) }}>Use {conflict.email}</button>
            <button type="button" className="link-btn" onClick={() => { setConflict(null); setMsg({ tone: 'info', text: `Kept ${account.email}. Finish with a password below.` }) }}>Keep mine</button>
          </span>
        </div>
      )}
      {msg && <p className={`social__note social__note--${msg.tone}`} role={msg.tone === 'error' ? 'alert' : 'status'}>{msg.text}</p>}
      <div className="social__or" aria-hidden="true"><span>{signin ? 'or sign in with email' : 'or sign up with email'}</span></div>
    </div>
  )
}
