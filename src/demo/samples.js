import { autoLook } from '../components/BrandArt.jsx'
import { myCard, portal } from '../lib/supabase.js'

// What a new workspace starts with, so there is something to try. These are ordinary rows in the person's own account
// under one client marked is_sample: everything works and saves, and removing that client removes all of it.
const NAME = 'Sample Café'
const POSTER = './assets/sample-cafe-poster.webp'
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA') }

export async function addSamples() {
  const l = autoLook(NAME)
  const c = await portal.add('portal_clients', { name: NAME, industry: 'Food and drink', is_sample: true, brand_a: l.a, brand_b: l.b, brand_pattern: l.pattern, brand_mark: l.mark, brand_label: l.name })
  const tasks = async () => {
    const [p, me] = await Promise.all([
      portal.add('portal_projects', { client_id: c.id, name: 'Morning offer', status: 'Active', starts_on: day(-3), due_on: day(10), budget_inr: 40000 }),
      myCard().catch(() => ({ name: '' })),
    ])
    const who = me.name.slice(0, 80)
    await portal.addMany('portal_tasks', [
      { project_id: p.id, title: 'Write the poster caption', status: 'To do', assignee: who, due_on: day(1) },
      { project_id: p.id, title: 'Make the Instagram story', status: 'In progress', assignee: who, due_on: day(3) },
      { project_id: p.id, title: 'Choose the photos', status: 'Done', assignee: who, due_on: day(-1) },
    ])
  }
  const design = async () => {
    const [a, blob] = await Promise.all([
      portal.add('portal_approvals', { client_id: c.id, title: 'Morning coffee poster', kind: 'Poster', version: 'v1', stage: 'Client review', requested_on: day(0) }),
      fetch(POSTER).then((r) => { if (!r.ok) throw new Error('Sample picture missing'); return r.blob() }),
    ])
    await portal.uploadFile(a, new File([blob], 'sample-cafe-poster.webp', { type: 'image/webp' }))
  }
  const jobs = await Promise.allSettled([
    tasks(), design(),
    portal.add('portal_campaigns', { client_id: c.id, name: 'Morning offer', channel: 'Instagram', status: 'Live', starts_on: day(-3), ends_on: day(10), spend: 5000, reach: 12000, clicks: 400, conversions: 35 }),
    portal.add('portal_invoices', { client_id: c.id, number: 'SAMPLE-001', issued_on: day(-2), due_on: day(12), amount_inr: 15000, status: 'Due' }),
  ])
  const bad = jobs.find((j) => j.status === 'rejected')
  if (bad) { await portal.remove('portal_clients', c.id).catch(() => {}); throw bad.reason } // all of it, or none
}

// Removes the sample clients and everything under them (the database deletes the rows below a client).
export async function removeSamples(clients, approvals) {
  const samples = clients.filter((c) => c.is_sample)
  const ids = new Set(samples.map((c) => c.id))
  const mine = new Set(approvals.filter((a) => ids.has(a.client_id)).map((a) => a.id))
  const files = (await portal.loadFiles()).filter((f) => mine.has(f.approval_id)).map((f) => f.path)
  await portal.clearFiles(files)
  for (const c of samples) await portal.remove('portal_clients', c.id)
}
