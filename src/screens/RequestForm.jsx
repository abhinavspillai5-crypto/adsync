import { useEffect, useState } from 'react'
import { friendly, requests } from '../lib/supabase.js'

// The client's own brief, opened from the agency's link: #request/<key>. No account.
const WHAT = ['Poster', 'Social post', 'Reel or video', 'Logo', 'Something else']
const SIZE = ['Square post', 'Story', 'Print', 'Not sure']
const EMPTY = { from_name: '', business: '', phone: '', what: '', size: '', details: '', need_by: '', sample_link: '' }
const pad = (n) => String(n).padStart(2, '0')
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }

export default function RequestForm() {
  const token = decodeURIComponent(window.location.hash.slice(1).split('/')[1] || '')
  const [agency, setAgency] = useState(null) // null: loading, '': bad link
  const [f, setF] = useState(EMPTY)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  useEffect(() => { requests.agency(token).then((n) => setAgency(n || '')).catch(() => setAgency('')) }, [token])
  useEffect(() => { document.title = agency ? `New request · ${agency}` : 'New request' }, [agency])
  const set = (k) => (e) => { setF((v) => ({ ...v, [k]: e.target.value })); setErr('') }

  const send = async (e) => {
    e.preventDefault()
    if (f.from_name.trim().length < 2) return setErr('Type your name.')
    if (f.business.trim().length < 2) return setErr('Type your business name.')
    if (!f.what) return setErr('Choose what you need.')
    if (f.details.trim().length < 5) return setErr('Write a few words about what you need.')
    const link = f.sample_link.trim()
    setBusy(true); setErr('')
    try { await requests.send(token, { ...f, sample_link: link && !/^https?:\/\//i.test(link) ? `https://${link}` : link }); setSent(true) } catch (x) { setErr(friendly(x).text) } finally { setBusy(false) }
  }
  const chips = (k, list, label) => (
    <fieldset className="rq-chips">
      <legend>{label}</legend>
      {list.map((o) => <button key={o} type="button" className="chip chip--pill" aria-pressed={f[k] === o} onClick={() => { setF((v) => ({ ...v, [k]: v[k] === o ? '' : o })); setErr('') }}>{o}</button>)}
    </fieldset>
  )

  return (
    <main className="rv al">
      <header className="rv-top"><span className="rv-brand">{agency || 'ADSYNC'}</span><span>New request</span></header>
      <section className="rv-card al-card" aria-labelledby="rq-t">
        {agency === null ? <p className="rv-sub" role="status">Opening the form…</p>
          : !agency ? <><h1 id="rq-t">This link can’t be opened</h1><p className="rv-sub">Ask your agency to send it again.</p></>
            : sent ? (
              <div role="status">
                <h1 id="rq-t">Sent. Thank you!</h1>
                <p className="rv-sub">{agency} has your request. They will send you a link to check the design.</p>
                <button type="button" className="dp-pill dp-pill--light" onClick={() => { setF((v) => ({ ...EMPTY, from_name: v.from_name, business: v.business, phone: v.phone })); setSent(false) }}>Send another request</button>
              </div>
            ) : (
              <form className="rq" onSubmit={send} noValidate>
                <h1 id="rq-t">What do you need?</h1>
                <label>Your name<input value={f.from_name} maxLength={60} autoComplete="name" onChange={set('from_name')} /></label>
                <label>Business name<input value={f.business} maxLength={120} autoComplete="organization" onChange={set('business')} /></label>
                {chips('what', WHAT, 'I need a')}
                {chips('size', SIZE, 'Size (optional)')}
                <label>Tell us about it<textarea value={f.details} rows={4} maxLength={1000} placeholder="The offer, the words to write, colours you like…" onChange={set('details')} /></label>
                <label>Needed by (optional)<input type="date" min={today()} value={f.need_by} onChange={set('need_by')} /></label>
                <label>Example link (optional)<input value={f.sample_link} maxLength={290} inputMode="url" placeholder="A post or picture you like" onChange={set('sample_link')} /></label>
                <label>WhatsApp number (optional)<input value={f.phone} maxLength={20} inputMode="tel" autoComplete="tel" onChange={set('phone')} /></label>
                {err && <p className="rv-err" role="alert">{err}</p>}
                <button type="submit" className="dp-pill rq-send" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
              </form>
            )}
      </section>
      <p className="rv-foot">Only {agency || 'your agency'} can read what you send. No account needed.</p>
    </main>
  )
}
