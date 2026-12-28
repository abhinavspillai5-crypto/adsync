import { useCallback, useEffect, useRef, useState } from 'react'
import { getSession, portal } from '../lib/supabase.js'
import { DEMO } from './mode.js'

// Rows for the main pages, from the signed-in person's own workspace or the agency they work for. In demo mode (mode.js)
// `rows` is always null and the pages show the sample agency instead. `failed`: the first load didn't work, so it keeps
// trying; pages stay on "Loading" and never fall back to sample data. Access is enforced by the database (RLS), not here.
// Which agency the dashboard shows: 'own' (my workspace) or 'team' (one I was invited to). Someone with both can switch;
// until they choose, a workspace with no clients gives way to the team, so an invited designer lands on their work.
const SIDE_KEY = 'adsync.side'
export const lastSide = () => { try { return localStorage.getItem(SIDE_KEY) || '' } catch { return '' } }
const saveSide = (v) => { try { localStorage.setItem(SIDE_KEY, v) } catch { /* ignore */ } }
export function setSide(v) { saveSide(`${v}!`); window.location.hash = 'dashboard/today'; window.location.reload() } // "!" = chosen by the person

// Everything the pages need, asked for at the same time.
const fetchAll = async () => {
  await portal.claim()
  return Promise.all([portal.read(), portal.myTeams().catch(() => []), portal.loadProjects(), portal.myNames().catch(() => [])])
}
// The menu and the page open together, so they share one opening load. A reload after a change always asks again.
let opening = null
const openAll = () => {
  if (!opening) { opening = fetchAll(); const done = () => { opening = null }; opening.then(done, done) }
  return opening
}

export function useRealData() {
  const [state, setState] = useState({ ready: DEMO, rows: null, available: false, team: null })
  const retry = useRef(0)
  const load = useCallback(async (first) => {
    if (DEMO) return setState({ ready: true, rows: null, available: false })
    try {
      const s = await getSession()
      if (!s) return setState({ ready: true, rows: null, available: false })
      const [d, teams, pt, names] = await (first === true ? openAll() : fetchAll())
      if (!d.isAgency && !teams.length) return setState({ ready: true, rows: null, available: false })
      const owned = d.clients.filter((c) => c.owner_id === d.userId)
      const work = owned.some((c) => !c.is_sample) // samples alone don't count as a workspace in use
      const picked = lastSide()
      const side = !d.isAgency ? 'team' : !teams.length ? 'own' : picked === 'own!' ? 'own' : picked === 'team!' ? 'team' : work ? 'own' : 'team'
      if (!picked.endsWith('!')) saveSide(side)
      const inTeam = new Set(d.agencyIds)
      const clients = side === 'own' ? owned : d.clients.filter((c) => c.owner_id !== d.userId && inTeam.has(c.id))
      const ids = new Set(clients.map((c) => c.id))
      const projects = pt.projects.filter((x) => ids.has(x.client_id))
      const pids = new Set(projects.map((x) => x.id))
      setState({
        ready: true,
        available: true,
        team: side === 'team' ? { name: teams.map((t) => t.name).join(', '), names } : null,
        both: d.isAgency && teams.length > 0,
        workspace: side === 'own' ? d.workspace : null,
        rows: {
          clients,
          campaigns: d.campaigns.filter((x) => ids.has(x.client_id)),
          invoices: d.invoices.filter((x) => ids.has(x.client_id)),
          approvals: d.approvals.filter((x) => ids.has(x.client_id)),
          projects,
          tasks: pt.tasks.filter((x) => pids.has(x.project_id)),
          strategies: pt.strategies.filter((x) => ids.has(x.client_id)),
        },
      })
    } catch {
      setState((st) => (st.rows ? st : { ...st, failed: true }))
      if (first === true || first === 'again') retry.current = setTimeout(() => load('again'), 4000)
    }
  }, [])
  useEffect(() => { load(true); return () => clearTimeout(retry.current) }, [load])
  // Swap one saved row into the local copy after a successful write.
  const replace = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: st.rows[key].map((x) => (x.id === row.id ? row : x)) } } : st)), [])
  const append = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: [...st.rows[key], row] } } : st)), [])
  return { ...state, loading: !state.ready, replace, append, reload: load }
}
