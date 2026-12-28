import { useCallback, useEffect, useState } from 'react'
import { getSession, isSupabaseConfigured, portal } from '../lib/supabase.js'

// Real rows for the main pages. `rows` is null unless a signed-in agency workspace exists AND the person has not
// switched to the sample demo; the public demo (no accounts / no sign-in) always gets null and keeps showing
// sample data. `available` says a real workspace exists (so the demo box can offer the switch).
// Row access is enforced by the database (RLS), not here.
const VIEW_KEY = 'adsync.view'
const wantsSample = () => { try { return localStorage.getItem(VIEW_KEY) === 'sample' } catch { return false } }
export const viewMode = () => (wantsSample() ? 'sample' : 'real')
export function setViewMode(mode) { try { localStorage.setItem(VIEW_KEY, mode === 'sample' ? 'sample' : 'real') } catch { /* ignore */ } window.location.reload() }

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
  const [state, setState] = useState({ ready: !isSupabaseConfigured, rows: null, available: false, team: null })
  const load = useCallback(async (first) => {
    if (!isSupabaseConfigured) return setState({ ready: true, rows: null, available: false })
    try {
      const s = await getSession()
      if (!s) return setState({ ready: true, rows: null, available: false })
      const [d, teams, pt, names] = await (first === true ? openAll() : fetchAll())
      if (!d.isAgency && !teams.length) return setState({ ready: true, rows: null, available: false })
      const owned = d.clients.filter((c) => c.owner_id === d.userId)
      const picked = lastSide()
      const side = !d.isAgency ? 'team' : !teams.length ? 'own' : picked === 'own!' ? 'own' : picked === 'team!' ? 'team' : owned.length ? 'own' : 'team'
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
        rows: wantsSample() ? null : {
          clients,
          campaigns: d.campaigns.filter((x) => ids.has(x.client_id)),
          invoices: d.invoices.filter((x) => ids.has(x.client_id)),
          approvals: d.approvals.filter((x) => ids.has(x.client_id)),
          projects,
          tasks: pt.tasks.filter((x) => pids.has(x.project_id)),
          strategies: pt.strategies.filter((x) => ids.has(x.client_id)),
        },
      })
    } catch { setState({ ready: true, rows: null, available: false }) }
  }, [])
  useEffect(() => { load(true) }, [load])
  // Swap one saved row into the local copy after a successful write.
  const replace = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: st.rows[key].map((x) => (x.id === row.id ? row : x)) } } : st)), [])
  const append = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: [...st.rows[key], row] } } : st)), [])
  return { ...state, loading: isSupabaseConfigured && !state.ready, replace, append, reload: load }
}
