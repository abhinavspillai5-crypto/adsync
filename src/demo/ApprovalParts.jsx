import { useState } from 'react'
import BrandArt from '../components/BrandArt.jsx'
import { client, person } from './data.js'

// Shared by the internal approval page and the client's review link.
const STEPS = ['Requested', 'Internal review', 'Client review', 'Decision']

// Where each approval is on the way to a decision, from its current stage and decision.
export function steps(a) {
  const at = a.decision ? 3 : a.stage === 'Client review' ? 2 : 1
  const out = STEPS.map((label, i) => ({ label, state: i < at ? 'done' : i === at ? 'now' : 'todo' }))
  out[0].note = `${a.requested} · ${person(a.from)?.name}`
  if (at >= 2) out[1].note = 'Passed'
  if (a.decision) { out[3].state = a.decision === 'Approved' ? 'done' : 'warn'; out[3].note = a.decision }
  else if (at === 2) out[2].note = 'Waiting for the client'
  else out[1].note = 'In progress'
  return out
}

export function Timeline({ a }) {
  return (
    <ol className="tl" aria-label="Approval status">
      {steps(a).map((s) => (
        <li key={s.label} className={`tl-step tl-step--${s.state}`} aria-current={s.state === 'now' ? 'step' : undefined}>
          <i aria-hidden="true">{s.state === 'done' ? '✓' : s.state === 'warn' ? '!' : ''}</i>
          <span><b>{s.label}</b>{s.note && <small>{s.note}</small>}</span>
        </li>
      ))}
    </ol>
  )
}

export function Preview({ a }) {
  return (
    <div className="ap-preview">
      <BrandArt brand={a.client} />
      <span className="ap-preview__tag">{a.kind} · {a.version}</span>
    </div>
  )
}

export function Thread({ a, onAdd, who, role }) {
  const [text, setText] = useState('')
  const send = (e) => { e.preventDefault(); const v = text.trim(); if (!v) return; onAdd(v); setText('') }
  return (
    <section className="ap-thread" aria-label="Comments">
      <h3>Comments <span>{a.comments.length}</span></h3>
      {a.comments.map((c) => (
        <div key={c.id} className={`ap-msg${c.role === 'Client' ? ' ap-msg--client' : ''}`}>
          <b>{c.by} <em>{c.role}</em></b>
          <p>{c.text}</p>
          <small>{c.when}</small>
        </div>
      ))}
      {a.log.map((l) => (
        <p key={l.id} className={`ap-log ap-log--${l.tone}`}><b>{l.by}</b> {l.text} · {l.when}</p>
      ))}
      <form className="ap-form" onSubmit={send}>
        <label className="sr-only" htmlFor={`ap-c-${a.id}`}>Add a comment as {who}</label>
        <textarea id={`ap-c-${a.id}`} rows={2} placeholder={`Add a comment as ${who}…`} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="dp-pill dp-pill--light" disabled={!text.trim()}>Comment</button>
      </form>
    </section>
  )
}
export const clientName = (a) => client(a.client)?.name
