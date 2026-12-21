import { useCallback, useEffect, useMemo, useState } from 'react'
import { Badge, Card, Empty, Page, Tabs } from './Pages.jsx'
import BrandLookEditor from '../components/BrandLookEditor.jsx'
import { autoLook, lookOf, presetLook } from '../components/BrandArt.jsx'
import { friendly, getSession, isSupabaseConfigured, portal } from '../lib/supabase.js'

// "My data": the one place in the dashboard that saves REAL rows. It is separate from the sample data on every
// other page. It only works for a signed-in agency (RLS in supabase/portal.sql decides what you can touch), never
// uses a service key, and when there is no sign-in it shows nothing editable.

const CAMPAIGN_STATUS = ['Live', 'In review', 'Scheduled', 'At risk', 'Completed']
const INVOICE_STATUS = ['Due', 'Overdue', 'Paid']
const STAGES = ['Client review', 'Internal review']
const PROJECT_STATUS = ['Planning', 'Active', 'On hold', 'At risk', 'Ready for sign-off', 'Completed']
const STRATEGY_STATUS = ['Draft', 'In review', 'Approved']
const TASK_STATUS = ['To do', 'In progress', 'In review', 'Done']

const f = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra })
export const SECTIONS = {
  Clients: {
    table: 'portal_clients', noun: 'client',
    fields: [f('name', 'Client name', 'text', { required: true, max: 120 }), f('industry', 'Industry', 'text', { max: 80 })],
  },
  Campaigns: {
    table: 'portal_campaigns', noun: 'campaign', needsClient: true,
    fields: [
      f('name', 'Campaign name', 'text', { required: true, max: 160 }), f('channel', 'Channel', 'text', { max: 60, hint: 'e.g. Instagram, Google Ads' }),
      f('status', 'Status', 'select', { options: CAMPAIGN_STATUS, init: 'Live' }),
      f('starts_on', 'Starts', 'date'), f('ends_on', 'Ends', 'date'),
      f('spend', 'Spend (₹)', 'number'), f('reach', 'Reach', 'number'), f('clicks', 'Clicks', 'number'), f('conversions', 'Conversions', 'number'),
    ],
  },
  Invoices: {
    table: 'portal_invoices', noun: 'invoice', needsClient: true,
    fields: [
      f('number', 'Invoice number', 'text', { required: true, max: 40 }), f('issued_on', 'Issued', 'date'), f('due_on', 'Due', 'date'),
      f('amount_inr', 'Amount (₹)', 'number'), f('status', 'Status', 'select', { options: INVOICE_STATUS, init: 'Due' }),
    ],
  },
  Projects: {
    table: 'portal_projects', noun: 'project', needsClient: true,
    fields: [
      f('name', 'Project name', 'text', { required: true, max: 160 }), f('status', 'Status', 'select', { options: PROJECT_STATUS, init: 'Planning' }),
      f('starts_on', 'Starts', 'date'), f('due_on', 'Due', 'date'), f('budget_inr', 'Budget (₹)', 'number'), f('note', 'Note', 'text', { max: 500 }),
    ],
  },
  Tasks: {
    table: 'portal_tasks', noun: 'task', needsProject: true,
    fields: [
      f('title', 'Task', 'text', { required: true, max: 160 }), f('status', 'Status', 'select', { options: TASK_STATUS, init: 'To do' }),
      f('assignee', 'Assigned to', 'text', { max: 80 }), f('due_on', 'Due', 'date'),
    ],
  },
  Strategy: {
    table: 'portal_strategies', noun: 'strategy', needsClient: true,
    fields: [
      f('title', 'Strategy name', 'text', { required: true, max: 160 }), f('pillar', 'Pillar', 'text', { max: 80, hint: 'e.g. Creator proof' }),
      f('goal', 'Goal', 'text', { max: 300, hint: 'e.g. Grow repeat buyers to 30%' }),
      f('status', 'Status', 'select', { options: STRATEGY_STATUS, init: 'Draft' }),
      f('progress', 'Progress to goal (%)', 'number', { pct: true }), f('review_on', 'Review date', 'date'),
    ],
  },
  Approvals: {
    table: 'portal_approvals', noun: 'approval', needsClient: true,
    fields: [
      f('title', 'What needs approval', 'text', { required: true, max: 160 }), f('kind', 'Type', 'text', { max: 60, hint: 'e.g. Ad banner' }),
      f('version', 'Version', 'text', { max: 12, init: 'v1' }), f('stage', 'Stage', 'select', { options: STAGES, init: 'Client review' }),
      f('requested_on', 'Requested', 'date'), f('note', 'Note', 'text', { max: 500 }),
    ],
  },
}
export const KEY = { Clients: 'clients', Campaigns: 'campaigns', Invoices: 'invoices', Projects: 'projects', Tasks: 'tasks', Strategy: 'strategies', Approvals: 'approvals' }

const initial = (sec) => Object.fromEntries(sec.fields.map((x) => [x.key, x.init ?? '']))
const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

// Turns the form into a row, or returns { error } in plain words. The database re-checks all of this.
function toRow(sec, values, parentId) {
  const row = {}
  if (sec.needsClient) {
    if (!parentId) return { error: 'Pick a client first.' }
    row.client_id = parentId
  }
  if (sec.needsProject) {
    if (!parentId) return { error: 'Pick a project first.' }
    row.project_id = parentId
  }
  for (const x of sec.fields) {
    const v = String(values[x.key] ?? '').trim()
    if (x.required && !v) return { error: `${x.label} is required.` }
    if (x.max && v.length > x.max) return { error: `${x.label} must be ${x.max} characters or fewer.` }
    if (x.type === 'number') {
      const n = v === '' ? 0 : Number(v)
      if (!Number.isFinite(n) || n < 0) return { error: `${x.label} must be a number, 0 or more.` }
      if (x.pct && (n > 100 || !Number.isInteger(n))) return { error: `${x.label} must be a whole number from 0 to 100.` }
      row[x.key] = x.pct && v === '' ? null : n
    } else if (x.type === 'date') row[x.key] = v || null
    else row[x.key] = v
  }
  if (row.starts_on && (row.ends_on || row.due_on) && (row.ends_on || row.due_on) < row.starts_on) return { error: 'The end date is before the start date.' }
  return { row }
}

export function Form({ sec, clients, parents, onAdd }) {
  const [values, setValues] = useState(() => initial(sec))
  const [clientId, setClientId] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const { row, error } = toRow(sec, values, clientId || parents[0]?.id)
    if (error) return setErr(error)
    setBusy(true); setErr('')
    // A new client gets its own look from its name (never a sample brand); change it later with "Brand look".
    if (sec.table === 'portal_clients') { const l = autoLook(row.name); Object.assign(row, { brand_a: l.a, brand_b: l.b, brand_pattern: l.pattern, brand_mark: l.mark, brand_label: l.name }) }
    try { await onAdd(row); setValues(initial(sec)) } catch (x) { setErr(friendly(x).text) } finally { setBusy(false) }
  }
  return (
    <form className="md-form" onSubmit={submit} noValidate>
      {(sec.needsClient || sec.needsProject) && (
        <label className="dp-field"><span>{sec.needsProject ? 'Project' : 'Client'}</span>
          <select value={clientId || parents[0]?.id || ''} onChange={(e) => setClientId(e.target.value)}>
            {parents.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      )}
      {sec.fields.map((x) => (
        <label key={x.key} className="dp-field"><span>{x.label}{x.required ? ' *' : ''}</span>
          {x.type === 'select'
            ? <select value={values[x.key]} onChange={(e) => setValues({ ...values, [x.key]: e.target.value })}>{x.options.map((o) => <option key={o}>{o}</option>)}</select>
            : <input type={x.type} value={values[x.key]} placeholder={x.hint || ''} min={x.type === 'number' ? 0 : undefined} maxLength={x.max} inputMode={x.type === 'number' ? 'decimal' : undefined}
                onChange={(e) => setValues({ ...values, [x.key]: e.target.value })} />}
        </label>
      ))}
      <div className="md-form__foot">
        <button className="dp-pill" type="submit" disabled={busy}>{busy ? 'Saving…' : `Add ${sec.noun}`}</button>
        {err && <span className="md-err" role="alert">{err}</span>}
      </div>
    </form>
  )
}

function Row({ name, line, extra, onDelete }) {
  const [sure, setSure] = useState(false)
  return (
    <div className="dp-line md-row">
      <span className="dp-line__main"><b>{name}</b><small>{line}</small></span>
      {extra}
      {sure
        ? <span className="md-confirm"><button type="button" className="dp-pill md-danger" onClick={onDelete}>Confirm delete</button><button type="button" className="dp-link" onClick={() => setSure(false)}>Cancel</button></span>
        : <button type="button" className="dp-link md-del" onClick={() => setSure(true)} aria-label={`Delete ${name}`}>Delete</button>}
    </div>
  )
}

export default function MyData() {
  const [phase, setPhase] = useState(isSupabaseConfigured ? 'loading' : 'off')
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('Clients')
  const [msg, setMsg] = useState('')
  const [lookFor, setLookFor] = useState(null) // client id whose brand look is being edited
  const [lookBusy, setLookBusy] = useState(false)

  const load = useCallback(async () => {
    setPhase('loading')
    try {
      const s = await getSession()
      if (!s) return setPhase('signedout')
      const d = await portal.load()
      setData({ ...d, ...(await portal.loadProjects()) })
      setPhase(d.isAgency ? 'ready' : 'noworkspace')
    } catch (x) { setMsg(friendly(x).text); setPhase('error') }
  }, [])
  useEffect(() => { if (isSupabaseConfigured) load() }, [load])

  const mine = useMemo(() => (data ? data.clients.filter((c) => c.owner_id === data.userId) : []), [data])
  const owned = useMemo(() => new Set(mine.map((c) => c.id)), [mine])
  const myProjects = useMemo(() => (data ? data.projects.filter((p) => owned.has(p.client_id)) : []), [data, owned])
  const pOwned = useMemo(() => new Set(myProjects.map((p) => p.id)), [myProjects])
  const name = (id) => mine.find((c) => c.id === id)?.name || 'Client'
  const pName = (id) => myProjects.find((p) => p.id === id)?.name || 'Project'
  const sec = SECTIONS[tab]
  const rows = !data ? [] : tab === 'Clients' ? mine : tab === 'Projects' ? myProjects
    : tab === 'Tasks' ? data.tasks.filter((r) => pOwned.has(r.project_id)) : data[KEY[tab]].filter((r) => owned.has(r.client_id))
  const parents = sec.needsProject ? myProjects : mine

  const add = async (row) => {
    const saved = await portal.add(sec.table, row)
    setData((d) => ({ ...d, [KEY[tab]]: [...d[KEY[tab]], saved] }))
    setMsg(`${sec.noun[0].toUpperCase()}${sec.noun.slice(1)} saved to your account.`)
  }
  const del = async (id) => {
    try {
      await portal.remove(sec.table, id)
      setData((d) => (tab === 'Clients'
        ? { ...d, clients: d.clients.filter((x) => x.id !== id), strategies: d.strategies.filter((x) => x.client_id !== id), projects: d.projects.filter((x) => x.client_id !== id), tasks: d.tasks.filter((x) => myProjects.find((p) => p.id === x.project_id)?.client_id !== id), campaigns: d.campaigns.filter((x) => x.client_id !== id), approvals: d.approvals.filter((x) => x.client_id !== id), invoices: d.invoices.filter((x) => x.client_id !== id) }
        : tab === 'Projects'
          ? { ...d, projects: d.projects.filter((x) => x.id !== id), tasks: d.tasks.filter((x) => x.project_id !== id) }
          : { ...d, [KEY[tab]]: d[KEY[tab]].filter((x) => x.id !== id) }))
      setMsg(`${sec.noun[0].toUpperCase()}${sec.noun.slice(1)} deleted.`)
    } catch (x) { setMsg(friendly(x).text) }
  }
  const saveLook = async (id, look) => {
    setLookBusy(true)
    try {
      const patch = look
        ? { brand_a: look.a, brand_b: look.b, brand_pattern: look.pattern, brand_mark: look.mark, brand_label: look.name }
        : { brand_a: null, brand_b: null, brand_pattern: null, brand_mark: null, brand_label: null }
      const saved = await portal.change('portal_clients', id, patch)
      setData((d) => ({ ...d, clients: d.clients.map((x) => (x.id === id ? { ...x, ...saved } : x)) }))
      setMsg(look ? 'Brand look saved.' : 'Brand look reset.'); setLookFor(null)
    } catch (x) { setMsg(friendly(x).text) } finally { setLookBusy(false) }
  }
  const setInvoiceStatus = async (id, status) => {
    try {
      const saved = await portal.change('portal_invoices', id, { status })
      setData((d) => ({ ...d, invoices: d.invoices.map((x) => (x.id === id ? saved : x)) }))
      setMsg('Invoice updated.')
    } catch (x) { setMsg(friendly(x).text) }
  }

  const gate = {
    off: ['Real data isn’t switched on for this site', 'Accounts aren’t connected here, so nothing can be saved. The rest of the dashboard keeps showing sample data.'],
    signedout: ['Sign in to enter real data', 'This page saves to your own account, so it needs a real sign-in. In the public demo nothing here is editable and nothing is saved.'],
    noworkspace: ['Finish setting up your workspace first', 'You’re signed in, but this account has no agency workspace yet. Complete the onboarding steps, then come back.'],
    error: ['Couldn’t load your data', msg],
  }[phase]

  return (
    <Page title="All my data" sub="Everything saved to your account, in one place: brand looks, deleting and bulk edits. For everyday work, use the “New … +” buttons on each page.">
      {phase === 'loading' && <Card><p className="dp-muted">Loading your data…</p></Card>}
      {gate && (
        <Card title={gate[0]}>
          <p className="dp-muted">{gate[1]}</p>
          <div className="dp-actions">
            {phase === 'signedout' && <a className="dp-pill" href="#welcome">Go to sign in</a>}
            {phase === 'error' && <button className="dp-pill" onClick={load}>Try again</button>}
          </div>
        </Card>
      )}
      {phase === 'ready' && (
        <>
          <p className="dp-note">Only you can see these rows. Clients you invite from the client portal see their own client only, read-only. Nothing here touches the sample data.</p>
          <Tabs label="Data type" value={tab} options={Object.keys(SECTIONS)} onChange={(t) => { setTab(t); setMsg('') }} />
          {msg && <p className="md-msg" role="status">{msg}</p>}
          {tab === 'Clients' && lookFor && mine.find((c) => c.id === lookFor) && (() => {
            const c = mine.find((x) => x.id === lookFor)
            return <BrandLookEditor key={c.id} initial={lookOf(c) || { ...presetLook(c.brand), name: c.name.slice(0, 24) }} defaultName={c.name} busy={lookBusy}
              onSave={(l) => saveLook(c.id, l)} onReset={lookOf(c) ? () => saveLook(c.id, null) : undefined} onClose={() => setLookFor(null)} />
          })()}
          <div className="dp-grid dp-grid--2-1">
            <Card title={`${tab} (${rows.length})`}>
              {rows.length === 0 && <Empty>{tab === 'Clients' ? 'No clients yet. Add your first one.' : (sec.needsProject ? myProjects.length : mine.length) ? `No ${tab.toLowerCase()} yet.` : sec.needsProject ? 'Add a project first.' : 'Add a client first.'}</Empty>}
              {tab === 'Clients' && rows.map((c) => <Row key={c.id} name={c.name} line={c.industry || 'No industry set'} extra={<>{c.is_sample ? <Badge>Draft</Badge> : null}<button type="button" className="dp-link" onClick={() => setLookFor(lookFor === c.id ? null : c.id)} aria-label={`Brand look for ${c.name}`}>Brand look</button></>} onDelete={() => del(c.id)} />)}
              {tab === 'Campaigns' && rows.map((c) => <Row key={c.id} name={c.name} line={`${name(c.client_id)} · ${c.channel || 'No channel'} · ${inr(c.spend)} spent`} extra={<Badge>{c.status}</Badge>} onDelete={() => del(c.id)} />)}
              {tab === 'Invoices' && rows.map((i) => (
                <Row key={i.id} name={i.number} line={`${name(i.client_id)} · ${inr(i.amount_inr)}${i.due_on ? ` · due ${i.due_on}` : ''}`} onDelete={() => del(i.id)}
                  extra={<select className="md-status" aria-label={`Status of ${i.number}`} value={i.status} onChange={(e) => setInvoiceStatus(i.id, e.target.value)}>{INVOICE_STATUS.map((o) => <option key={o}>{o}</option>)}</select>} />
              ))}
              {tab === 'Projects' && rows.map((p) => <Row key={p.id} name={p.name} line={`${name(p.client_id)} · ${inr(p.budget_inr)} budget${p.due_on ? ` · due ${p.due_on}` : ''}`} extra={<Badge>{p.status}</Badge>} onDelete={() => del(p.id)} />)}
              {tab === 'Tasks' && rows.map((t) => <Row key={t.id} name={t.title} line={`${pName(t.project_id)}${t.assignee ? ` · ${t.assignee}` : ''}${t.due_on ? ` · due ${t.due_on}` : ''}`} extra={<Badge>{t.status}</Badge>} onDelete={() => del(t.id)} />)}
              {tab === 'Strategy' && rows.map((x) => <Row key={x.id} name={x.title} line={`${name(x.client_id)}${x.pillar ? ` · ${x.pillar}` : ''}${x.progress != null ? ` · ${x.progress}% to goal` : ''}`} extra={<Badge>{x.status}</Badge>} onDelete={() => del(x.id)} />)}
              {tab === 'Approvals' && rows.map((a) => <Row key={a.id} name={a.title} line={`${name(a.client_id)} · ${a.kind || 'No type'} · ${a.version}`} extra={<Badge>{a.decision || a.stage}</Badge>} onDelete={() => del(a.id)} />)}
            </Card>
            <Card title={`Add ${sec.noun}`}>
              {(sec.needsClient || sec.needsProject) && !parents.length
                ? <p className="dp-muted">{sec.needsProject ? 'Add a project first, then you can add tasks to it.' : `Add a client first, then you can add ${tab.toLowerCase()} for them.`}</p>
                : <Form key={tab} sec={sec} clients={mine} parents={parents} onAdd={add} />}
            </Card>
          </div>
        </>
      )}
    </Page>
  )
}
