import { useEffect, useState } from 'react'
import BrandArt from '../components/BrandArt.jsx'
import { APPROVALS, CAMPAIGNS, CLIENTS, INVOICES, byId, inr, num } from '../demo/data.js'
import { Badge } from '../demo/Pages.jsx'
import { invoiceCsv, invoicePdf } from '../demo/exporters.js'
import { MeetingForm, MeetingList } from '../demo/MeetingParts.jsx'
import { useMeetings } from '../demo/meetings.js'
import { ExtraList } from '../demo/ExtraParts.jsx'
import { extras, money, useExtras } from '../demo/extras.js'

// Client portal PREVIEW: #portal/<client>. Read-only, and it only ever lists the chosen client's
// own campaigns, approvals and invoices. It is NOT a secure portal: there is no sign-in, and the
// sample data of every client ships in the same page. A live portal needs Supabase Auth plus
// row-level security so each client's login can only read its own rows.
const readId = () => decodeURIComponent(window.location.hash.slice(1).split('/')[1] || '')

export default function Portal() {
  const [id, setId] = useState(readId)
  useEffect(() => {
    const on = () => setId(readId())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const c = byId(CLIENTS, id)
  const ms = useMeetings(c?.id || '__none')
  const xs = useExtras(c?.id || '__none')
  useEffect(() => { document.title = c ? `${c.name} · Client portal preview` : 'Client portal preview' }, [c])
  const pick = (v) => { window.location.hash = `portal/${v}` }

  if (!c) {
    return (
      <main className="rv">
        <header className="rv-top"><span className="rv-brand">ADSYNC</span><span>Client portal preview</span></header>
        <section className="rv-card"><h1>Choose a client to preview</h1>
          <div className="rv-actions">{CLIENTS.map((x) => <button key={x.id} type="button" className="dp-pill dp-pill--light" onClick={() => pick(x.id)}>{x.name}</button>)}</div>
        </section>
      </main>
    )
  }
  const campaigns = CAMPAIGNS.filter((x) => x.client === c.id)
  const approvals = APPROVALS.filter((x) => x.client === c.id)
  const invoices = INVOICES.filter((x) => x.client === c.id)
  const spend = campaigns.reduce((s, x) => s + x.spend, 0)
  const owed = invoices.filter((x) => x.status !== 'Paid').reduce((s, x) => s + x.amount, 0)
  return (
    <main className="rv">
      <header className="rv-top">
        <span className="rv-brand">ADSYNC</span>
        <span className="po-who"><b>{c.name}</b> · client portal</span>
        <label className="po-pick">Preview as <select value={c.id} onChange={(e) => pick(e.target.value)}>{CLIENTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      </header>
      <p className="po-banner" role="note">Preview only. There is no sign-in here, so this is not secure. A live portal needs each client to sign in and see only their own rows.</p>

      <section className="po-stats" aria-label="Summary">
        <div><small>Campaigns</small><b>{campaigns.length}</b></div>
        <div><small>Spend to date</small><b>{inr(spend)}</b></div>
        <div><small>Waiting on you</small><b>{approvals.length}</b></div>
        <div><small>Outstanding</small><b>{inr(owed)}</b></div>
      </section>

      <section className="rv-card" aria-labelledby="po-c"><h2 id="po-c">Your campaigns</h2>
        {campaigns.map((x) => (
          <div key={x.id} className="po-row">
            <span className="po-thumb"><BrandArt brand={x.client} /></span>
            <span className="po-main"><b>{x.name}</b><small>{x.channel} · {x.start} – {x.end}</small></span>
            <span className="po-num"><small>Reach</small><b>{x.reach ? num(x.reach) : '—'}</b></span>
            <span className="po-num"><small>Conversions</small><b>{x.conversions ? num(x.conversions) : '—'}</b></span>
            <Badge>{x.status}</Badge>
          </div>
        ))}
        {!campaigns.length && <p>No campaigns yet.</p>}
      </section>

      <section className="rv-card" aria-labelledby="po-a"><h2 id="po-a">Approvals</h2>
        {approvals.map((x) => (
          <div key={x.id} className="po-row">
            <span className="po-main"><b>{x.title}</b><small>{x.kind} · {x.version} · requested {x.requested}</small></span>
            <a className="dp-link" href={`#client-review/${x.id}`}>Review →</a>
          </div>
        ))}
        {!approvals.length && <p>Nothing is waiting for you.</p>}
      </section>

      <section className="rv-card" aria-labelledby="po-i"><h2 id="po-i">Invoices</h2>
        {invoices.map((x) => (
          <div key={x.id} className="po-row">
            <span className="po-main"><b>{x.id}</b><small>Issued {x.issued} · due {x.due}</small></span>
            <b>{inr(x.amount)}</b><Badge>{x.status}</Badge>
            <button type="button" className="dp-inline" onClick={() => invoicePdf(x)} aria-label={`Download ${x.id} as PDF`}>PDF</button>
          </div>
        ))}
        {invoices.length > 0 && <button type="button" className="dp-inline po-csv" onClick={() => invoiceCsv(invoices, `${c.id}-invoices.csv`)}>Download all (CSV)</button>}
        {!invoices.length && <p>No invoices yet.</p>}
      </section>
      <section className="rv-card" aria-labelledby="po-m"><h2 id="po-m">Meet with us</h2>
        <p className="rv-sub">Ask {'your agency'} for a call or a visit. They confirm a time and it shows up below.</p>
        <MeetingForm clientId={c.id} mode="request" />
        <h3 className="cp-h3">Your meetings</h3>
        <MeetingList items={ms} empty="No meetings yet." />
      </section>
      {xs.length > 0 && (
        <section className="rv-card" aria-labelledby="po-x"><h2 id="po-x">Extra work</h2>
          <p className="rv-sub">Anything outside the agreed scope is quoted here first. Work only starts after you approve.</p>
          <ExtraList items={xs} onDecide={(x, s) => extras.decide(x.id, s)} />
        </section>
      )}
      <p className="rv-foot">Public demo · sample content only · read-only</p>
    </main>
  )
}
