import BrandArt from '../components/BrandArt.jsx'

// The Figma dashboard's stat cards, campaign cards and workload, filled with the signed-in agency's own rows.
const D = (f) => `./assets/dash/${f}`

export function StatCard({ shape = 'vector-4', icon, title, value, sub, link, onOpen }) {
  return (
    <div className="rb-stat">
      <img className="rb-body" alt="" src={D(`${shape}.svg`)} />
      <img className="rb-tab" alt="" src={D('vector-2.svg')} />
      <span className="rb-ico"><img alt="" src={D(icon)} /></span>
      <h2>{title}</h2>
      <b className="rb-value">{value}</b>
      <p>{sub}</p>
      {link && <button type="button" onClick={onOpen}>{link}</button>}
    </div>
  )
}

const day = (d) => (d ? new Date(`${d}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '')

export function CampaignRow({ campaigns, clients, onOpen }) {
  return (
    <section className="rb-campaigns">
      <div className="rb-head"><h2>Campaigns</h2>{onOpen && <button type="button" onClick={onOpen}>See more →</button>}</div>
      {!campaigns.length && <div className="dp-card"><p className="dp-muted">No campaigns yet. When you add one, it shows up here with its client’s colours.</p></div>}
      {campaigns.length > 0 && (
        <div className="rb-row">
          {campaigns.slice(0, 6).map((c) => {
            const cl = clients.find((x) => x.id === c.client_id)
            return (
              <article key={c.id} className="rb-camp">
                <div className="rb-art"><BrandArt brand={cl?.brand || 'monsoon'} name={cl?.name} look={cl?.brand_a ? { a: cl.brand_a, b: cl.brand_b, pattern: cl.brand_pattern, mark: cl.brand_mark, name: cl.brand_label } : undefined} /></div>
                <h3>{c.name}</h3>
                <p>{[c.channel, c.starts_on && `${day(c.starts_on)}${c.ends_on ? ` – ${day(c.ends_on)}` : ''}`].filter(Boolean).join(' · ') || cl?.name}</p>
                <p className={`rb-status${c.status === 'Live' ? ' is-live' : ''}`}>{c.status}</p>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

// Open tasks for each person named on them. A count, not a guess at how busy someone is.
export function Workload({ tasks }) {
  const count = {}
  for (const t of tasks) if (t.status !== 'Done' && !t.client_step) for (const n of String(t.assignee || '').split(',').map((x) => x.trim()).filter(Boolean)) count[n] = (count[n] || 0) + 1
  const list = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const top = list[0]?.[1] || 1
  return (
    <div className="dp-card">
      <div className="dp-card__head"><h2>Team workload</h2></div>
      {list.map(([n, v]) => (
        <div key={n} className="rb-load"><span>{n}</span><i><b style={{ width: `${(v / top) * 100}%` }} /></i><small>{v} open</small></div>
      ))}
      {!list.length && <p className="dp-muted">Put a name on a task and their open work shows up here.</p>}
    </div>
  )
}
