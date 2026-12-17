import { useEffect, useState } from 'react'
import { DemoProvider, useDemo } from '../demo/store.jsx'
import { client } from '../demo/data.js'
import { Thread, Timeline } from '../demo/ApprovalParts.jsx'
import ProofRoom from '../demo/ProofRoom.jsx'

// The client's side of an approval, opened from the link on an approval page: #client-review/<id>.
// Public demo: no sign-in, sample data only, and nothing typed here is saved or sent anywhere.
const readId = () => decodeURIComponent(window.location.hash.slice(1).split('/')[1] || '')

function Page() {
  const { approvals, decide, addComment } = useDemo()
  const [id, setId] = useState(readId)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => {
    const on = () => setId(readId())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const a = approvals.find((x) => x.id === id)
  useEffect(() => { document.title = a ? `Review · ${a.title}` : 'Review link not found' }, [a])
  const who = name.trim() || 'Client'
  const respond = (decision) => {
    if (decision === 'Changes requested' && !note.trim()) { setErr('Tell us what to change so the team can act on it.'); return }
    setErr('')
    if (note.trim()) addComment(a.id, note.trim(), who, 'Client')
    decide(a.id, decision, who)
    setNote('')
  }
  if (!a) {
    return (
      <main className="rv"><section className="rv-card"><h1>This review link isn’t valid</h1><p>Ask your account manager for a new one.</p></section></main>
    )
  }
  return (
    <main className="rv">
      <header className="rv-top">
        <span className="rv-brand">ADSYNC</span>
        <span>Review request for {client(a.client).name}</span>
      </header>
      <div className="rv-grid">
        <section className="rv-card" aria-labelledby="rv-title">
          <h1 id="rv-title">{a.title}</h1>
          <p className="rv-sub">{a.kind} · {a.version} · shared by your Adsync team</p>
          <ProofRoom a={a} role="Client" who={who} />
          <p>{a.note}</p>
          <Thread a={a} who={who} role="Client" onAdd={(text) => addComment(a.id, text, who, 'Client')} />
        </section>
        <aside className="rv-card rv-side" aria-label="Your decision">
          <h2>Your decision</h2>
          <Timeline a={a} />
          {a.decision ? (
            <div className="rv-done" role="status">
              <b>{a.decision === 'Approved' ? 'Approved. Thank you!' : 'Changes requested. Thank you!'}</b>
              <p>The team has been told. <small>(Demo: nothing was actually sent.)</small></p>
              <button type="button" className="dp-pill dp-pill--light" onClick={() => decide(a.id, null)}>Change my response</button>
            </div>
          ) : (
            <>
              <label className="rv-field">Your name<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya" autoComplete="off" /></label>
              <label className="rv-field">Note for the team <small>(needed if you ask for changes)</small>
                <textarea rows={3} maxLength={500} value={note} onChange={(e) => { setNote(e.target.value); setErr('') }} aria-invalid={!!err} aria-describedby={err ? 'rv-err' : undefined} />
              </label>
              {err && <p id="rv-err" className="rv-err" role="alert">{err}</p>}
              <div className="rv-actions">
                <button type="button" className="dp-pill" onClick={() => respond('Approved')}>Approve</button>
                <button type="button" className="dp-pill dp-pill--light" onClick={() => respond('Changes requested')}>Request changes</button>
              </div>
            </>
          )}
        </aside>
      </div>
      <p className="rv-foot">Public demo · sample content only · nothing here is saved or sent</p>
    </main>
  )
}
export default function Review() { return <DemoProvider><Page /></DemoProvider> }
