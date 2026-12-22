import { useEffect, useState } from 'react'
import { friendly, isSupabaseConfigured, loadSaved, passwordReset } from '../lib/supabase.js'

// Forgot password: #reset-password. Two steps on one page.
//   1. Ask for a link. The answer is the same whether or not the email has an account.
//   2. Open the link from the email, then choose a new password. Works on another device too.
// src/lib/supabase.js reads the link before anything else loads and takes its tokens off the address bar.
export default function ResetPassword({ onSignIn }) {
  const [step, setStep] = useState(passwordReset.opened() ? 'checking' : 'ask') // ask, sent, checking, choose, done
  const [email, setEmail] = useState(passwordReset.email)
  const [pw, setPw] = useState('')
  const [again, setAgain] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(passwordReset.linkFailed() ? 'That link has expired or was already used. Ask for a new one below.' : '')
  const [othersOut, setOthersOut] = useState(true)
  const [next, setNext] = useState('client-portal')

  useEffect(() => {
    if (!passwordReset.opened()) return
    passwordReset.start().then((s) => { setEmail(s.user.email); setStep('choose') })
      .catch((e) => { passwordReset.clear(); setErr(friendly(e).kind === 'network' ? friendly(e).text : 'That link has expired or was already used. Ask for a new one below.'); setStep('ask') })
  }, [])
  useEffect(() => { document.title = 'ADSYNC · Reset password'; document.getElementById('step-title')?.focus({ preventScroll: true }) }, [step])

  const ask = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try { await passwordReset.send(email); setStep('sent') } catch (x) {
      const f = friendly(x)
      setErr(f.kind === 'rate' ? 'Too many reset emails were sent just now. Wait a while, up to an hour, then try again.' : f.text)
    } finally { setBusy(false) }
  }
  const save = async (e) => {
    e.preventDefault()
    if (pw.length < 8 || !/\d/.test(pw)) return setErr('Use at least 8 characters, including a number.')
    if (pw !== again) return setErr('The two passwords don’t match.')
    setBusy(true); setErr('')
    try {
      const r = await passwordReset.save(pw)
      setOthersOut(r.othersOut)
      setPw(''); setAgain('')
      const saved = await loadSaved().catch(() => null)
      if (saved?.launched) setNext('dashboard')
      setStep('done')
    } catch (x) {
      if (x?.code === 'session_not_found' || x?.name === 'AuthSessionMissingError') { passwordReset.clear(); setStep('ask'); setErr('This reset has expired. Ask for a new link below.') } else setErr(friendly(x).text)
    } finally { setBusy(false) }
  }
  const back = <button type="button" className="dp-inline" onClick={() => { passwordReset.clear(); onSignIn(passwordReset.from) }}>Back to sign in</button>
  const error = err && <p className="rv-err" role="alert">{err}</p>

  return (
    <main className="rv">
      <header className="rv-top"><span className="rv-brand">ADSYNC</span><span className="po-who">Reset password</span><span /></header>
      <section className="rv-card cp-signin" aria-labelledby="step-title">
        {!isSupabaseConfigured ? <><h1 id="step-title" tabIndex={-1}>Sign-in isn’t set up</h1><p>This site isn’t connected to its accounts service yet.</p></>
          : step === 'checking' ? <><h1 id="step-title" tabIndex={-1}>Checking your link…</h1></>
          : step === 'ask' ? (
            <>
              <h1 id="step-title" tabIndex={-1}>Forgot your password?</h1>
              <p>Enter the email you sign in with. We’ll send you a link to choose a new password.</p>
              <form onSubmit={ask} className="cp-form">
                <label className="rv-field">Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
                {error}
                <button type="submit" className="dp-pill" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
              </form>
              {back}
            </>
          ) : step === 'sent' ? (
            <>
              <h1 id="step-title" tabIndex={-1}>Check your email</h1>
              <p>If <b>{email.trim()}</b> has an ADSYNC account, a reset link is on its way. It works once. Check spam if you don’t see it in a few minutes.</p>
              <p>Still nothing? Ask the person who invited you to ADSYNC for help.</p>
              <button type="button" className="dp-inline" onClick={() => setStep('ask')}>Use a different email</button>
              {back}
            </>
          ) : step === 'choose' ? (
            <>
              <h1 id="step-title" tabIndex={-1}>Choose a new password</h1>
              <p>For <b>{email}</b>. Use at least 8 characters, including a number.</p>
              <form onSubmit={save} className="cp-form" noValidate>
                <input type="email" autoComplete="username" value={email} readOnly hidden />
                <label className="rv-field">New password<input type={show ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
                <label className="rv-field">Repeat new password<input type={show ? 'text' : 'password'} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></label>
                <label className="rp-show"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords</label>
                {error}
                <button type="submit" className="dp-pill" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
              </form>
            </>
          ) : (
            <>
              <h1 id="step-title" tabIndex={-1}>Your password is changed</h1>
              <p>You’re signed in on this device. {othersOut ? 'Other devices need the new password to sign in again.' : 'Other devices may still be signed in.'}</p>
              <button type="button" className="dp-pill" onClick={() => { window.location.hash = next }}>{next === 'dashboard' ? 'Open my workspace' : 'Open the client portal'}</button>
            </>
          )}
      </section>
    </main>
  )
}
