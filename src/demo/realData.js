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

export function useRealData() {
  const [state, setState] = useState({ ready: !isSupabaseConfigured, rows: null, available: false })
  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return setState({ ready: true, rows: null, available: false })
    try {
      const s = await getSession()
      if (!s) return setState({ ready: true, rows: null, available: false })
      const d = await portal.load()
      if (!d.isAgency) return setState({ ready: true, rows: null, available: false })
      const clients = d.clients.filter((c) => c.owner_id === d.userId)
      const ids = new Set(clients.map((c) => c.id))
      const pt = await portal.loadProjects()
      const projects = pt.projects.filter((x) => ids.has(x.client_id))
      const pids = new Set(projects.map((x) => x.id))
      setState({
        ready: true,
        available: true,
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
  useEffect(() => { load() }, [load])
  // Swap one saved row into the local copy after a successful write.
  const replace = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: st.rows[key].map((x) => (x.id === row.id ? row : x)) } } : st)), [])
  const append = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: [...st.rows[key], row] } } : st)), [])
  return { ...state, loading: isSupabaseConfigured && !state.ready, replace, append, reload: load }
}
