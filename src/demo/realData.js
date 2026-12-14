import { useCallback, useEffect, useState } from 'react'
import { getSession, isSupabaseConfigured, portal } from '../lib/supabase.js'

// Real rows for the main pages. Returns { ready, rows } where rows is null unless a signed-in agency with at
// least one client of its own is present. The public demo (no accounts / no sign-in) always gets null, so it
// keeps showing sample data. Row access is enforced by the database (RLS), not here.
export function useRealData() {
  const [state, setState] = useState({ ready: !isSupabaseConfigured, rows: null })
  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return setState({ ready: true, rows: null })
    try {
      const s = await getSession()
      if (!s) return setState({ ready: true, rows: null })
      const d = await portal.load()
      if (!d.isAgency) return setState({ ready: true, rows: null })
      const clients = d.clients.filter((c) => c.owner_id === d.userId)
      if (!clients.length) return setState({ ready: true, rows: null })
      const ids = new Set(clients.map((c) => c.id))
      const pt = await portal.loadProjects()
      const projects = pt.projects.filter((x) => ids.has(x.client_id))
      const pids = new Set(projects.map((x) => x.id))
      setState({
        ready: true,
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
    } catch { setState({ ready: true, rows: null }) }
  }, [])
  useEffect(() => { load() }, [load])
  // Swap one saved row into the local copy after a successful write.
  const replace = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: st.rows[key].map((x) => (x.id === row.id ? row : x)) } } : st)), [])
  const append = useCallback((key, row) => setState((st) => (st.rows ? { ...st, rows: { ...st.rows, [key]: [...st.rows[key], row] } } : st)), [])
  return { ...state, replace, append }
}
