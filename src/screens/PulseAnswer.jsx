import { useEffect, useState } from 'react'
import { friendly, submitPulse } from '../lib/supabase.js'
import { BLOCKERS, MOODS } from '../demo/pulse.js'

// A teammate's weekly check-in, opened from the owner's private link: #pulse/<token>. No account, no sign-in.
// The answer is anonymous unless they tick "share my name". A soft once-a-week flag is kept on this device only.
const readToken = () => decodeURIComponent(window.location.hash.slice(1).split('/')[1] || '')
const weekKey = () => { const d = new Date(); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10) }
export default function PulseAnswer() {
  const [token, setToken] = useState(readToken)
  const key = `adsync.pulse.${token.slice(0, 12)}.${weekKey()}`
  const [done, setDone] = useState(() => { try { return localStorage.getItem(key) === '1' } catch { return false } })
  const [score, setScore] = useState(0)
  const [blockers, setBlockers] = useState([])
  const [note, setNote] = useState('')
  const [share, setShare] = useState(false)
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { const on = () => setToken(readToken()); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  useEffect(() => { document.title = 'Weekly check-in' }, [])
  const toggle = (b) => setBlockers((l) => (l.includes(b) ? l.filter((x) => x !== b) : l.length < 3 ? [...l, b] : l))
  const send = async (e) => {
    e.preventDefault()
    if (!score) return setErr('Pick how your week was.')
    if (share && !name.trim()) return setErr('Type your name, or untick “Share my name”.')
    setBusy(true); setErr('')
    try {
      await submitPulse(token, { score, blockers, note: note.trim().slice(0, 200), name: share ? name.trim().slice(0, 60) : '' })
      try { localStorage.setItem(key, '1') } catch { /* ignore */ }
      setDone(true)
    } catch (x) { setErr(friendly(x).text) } finally { setBusy(false) }
  }
  return (
    <main className="rv">
      <header className="rv-top"><span className="rv-brand">ADSYNC</span><span>Weekly team check-in</span></header>
      <section className="rv-card" style={{ maxWidth: 640, margin: '0 auto' }} aria-labelledby="pa-t">
        <h1 id="pa-t">How was your week?</h1>
        {done ? (
          <div className="pu-thanks" role="status"><b>Thanks for checking in.</b><span>Your answer is saved. You can answer again next week.</span></div>
        ) : (
          <form className="pu-form" onSubmit={send} noValidate>
            <p className="rv-sub">Takes about 20 seconds. Your answer is anonymous unless you choose to share your name. Your team lead only sees group totals.</p>
            <fieldset>
              <legend>Pick one</legend>
              <div className="pu-moods">{MOODS.map(([n, label]) => <button key={n} type="button" className="pu-mood" aria-pressed={score === n} onClick={() => { setScore(n); setErr('') }}><b>{n}</b><span>{label}</span></button>)}</div>
            </fieldset>
            <fieldset>
              <legend>What got in the way? <small>(up to 3, optional)</small></legend>
              <div className="pu-chips">{BLOCKERS.map((b) => <button key={b} type="button" className="chip chip--pill" aria-pressed={blockers.includes(b)} onClick={() => toggle(b)}>{b}</button>)}</div>
            </fieldset>
            <label className="pu-note">Anything to add? <small>(optional)</small><textarea rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <label className="pu-share"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} /> Share my name with my answer <small>(off = anonymous)</small></label>
            {share && <label className="pu-note">Your name<input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>}
            {err && <p className="rv-err" role="alert">{err}</p>}
            <button type="submit" className="dp-pill" disabled={busy}>{busy ? 'Sending…' : 'Send my check-in'}</button>
          </form>
        )}
      </section>
      <p className="rv-foot">Nothing is emailed or tracked. This link only lets you add one answer.</p>
    </main>
  )
}
